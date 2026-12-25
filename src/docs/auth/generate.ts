/** Split the Auth README into operation and topic pages during the existing sync. */
import { applicationRoutes, groups, internalRoutes, topics } from './catalog.ts';

const topicLinks = new Map<string, string>(Object.entries(topics).map(([slug, heading]) => [heading, slug + '/']));
topicLinks.set('Recovery codes', 'second-factor/#recovery-codes');
topicLinks.set('Email templates', 'emails/#email-templates');

function linkTopics(text: string) {
  return text.replace(/see "([^"]+)"/gi, (original, heading: string) => {
    const target = topicLinks.get(heading);
    return target ? original.slice(0, 4) + '[' + heading + '](../' + target + ')' : original;
  }).replace(/\]\(#([a-z-]+)\)/g, (original, slug: string) => slug in topics ? '](../' + slug + '/)' : original);
}

// Keep provider credentials with the sign-in flow, sourced from the configuration table.
function providerSections(oauth: string, configuration: string) {
  const rows = configuration.split('\n');
  const providers = ['Google', 'GitHub', 'Microsoft', 'Apple', 'OpenID Connect providers'];
  const [overview, ...sections] = oauth.split('\n### ');
  const content = new Map(sections.map(section => [section.split('\n')[0], section.slice(section.indexOf('\n')).trim()]));
  const result = [overview.trim()];
  for (const name of providers) {
    const prefix = name.startsWith('OpenID') ? /^\| `OAUTH_(OIDC|<NAME>)/ : new RegExp('^\\| `OAUTH_' + name.toUpperCase() + '_');
    const settings = rows.filter(line => prefix.test(line));
    if (!settings.length) throw new Error('Missing Auth settings for ' + name);
    result.push('## ' + name, ['| Variable | Default | Role |', '| --- | --- | --- |', ...settings].join('\n'));
    const instructions = content.get(name);
    if (instructions) result.push(instructions);
    content.delete(name);
  }
  for (const [heading, body] of content) result.push('## ' + heading, body);
  return result.join('\n\n');
}

function errorSections(text: string) {
  return text.replace(/^\| `error` .*\n\| --- .*\n/m, '')
    .replace(/^\| `(\w+)` \| (.+) \|$/gm, '## $1\n\n$2\n')
    .replace('Password rules follow', '## Password requirements\n\nPassword rules follow')
    .replace('Other values of `error`', '## Other errors\n\nOther values of `error`')
    .replace('Password sign-in accepts', '## Sign-in limits\n\nPassword sign-in accepts');
}

/** One line per status. A row may also ask what the route tells: "Whether it is ready: 200, or 503 when it is not". */
export function responseList(response: string) {
  return response.replace(/^Whether (.+?): 200, or (?=[45]\d\d )/, '200 when $1; ')
    .replace(/(^|; )([2-5]\d\d)\b(?: and |; |, | )?/g, '\n- `$2` ').trim();
}

const operations = groups.flatMap(group => group.entries);

/** Read every row, keeping the three token grants distinct. */
export function readRoutes(table: string) {
  const routes = new Map<string, { method: string; path: string; input: string; response: string }>();
  for (const line of table.trim().split('\n').slice(2)) {
    const row = /^\| `([A-Z]+) (\/[^\x60]+)` \| (.*?)\| (.+) \|$/.exec(line);
    if (!row) throw new Error(`Invalid Auth route: ${line}`);
    const [, method, path, input, response] = row;
    const key = method + ' ' + (path.startsWith('/token?') ? path : path.split('?')[0]);
    if (routes.has(key)) throw new Error(`Duplicate Auth route: ${key}`);
    routes.set(key, { method, path, input: input.trim(), response });
  }
  return routes;
}

/** Prepare all pages before writing any file. Unexpected README changes must fail the sync. */
export function authPages(markdown: string) {
  const sections = new Map<string, string>();
  for (const section of markdown.split(/^## /m).slice(1)) {
    const [heading, ...lines] = section.split('\n');
    sections.set(heading, lines.join('\n').trim());
  }
  const api = sections.get('API') ?? '';
  const [intro, table, ...details] = api.split('\n\n');
  const prefix = intro.match(/`(\/auth\/v\d+)`/)?.[1];
  if (!prefix || !table?.startsWith('| Method and route')) throw new Error('Missing Auth API table or prefix');
  const routes = readRoutes(table);
  const admin = details.join('\n\n');
  const sessions = admin.indexOf('Access tokens are signed');
  if (sessions < 0) throw new Error('Missing Auth session descriptions');
  const lifecycle = admin.split('\n\n').find(paragraph => paragraph.startsWith('Access tokens are checked'));
  sections.set(topics.sessions, admin.slice(sessions)
    .replace('A session is `', '## Session fields\n\nA session is `')
    .replace('A user is `', '## User fields\n\nA user is `')
    .replace('Besides identity and metadata', '## Token claims\n\nBesides identity and metadata')
    + (lifecycle ? '\n\n## Session expiry\n\n' + lifecycle : ''));
  sections.set(topics.administration, admin.slice(0, sessions).trim()
    .replace(/^`(PUT|DELETE|POST) (\/(?:admin\/|invite)[^`]+|\/invite)`/gm, '## $1 $2\n\n`$1 $2`'));

  // Called by the server of an application or by the gateway: a page made for a browser or a
  // plain client would mislead, so they are described with the sessions they serve.
  const rows = [...applicationRoutes, ...internalRoutes].map(route => {
    const contract = routes.get(route);
    if (!contract) throw new Error(`Missing Auth route: ${route}`);
    routes.delete(route);
    return { route, contract };
  }).filter(({ route }) => applicationRoutes.includes(route));
  const applicationSessions = topics['server-rendered-sessions'];
  const described = sections.get(applicationSessions);
  if (!described) throw new Error(`Missing Auth section: ${applicationSessions}`);
  sections.set(applicationSessions, described +
    '\n\n### Routes for the server of an application\n\n| Route | Response |\n| --- | --- |\n' +
    rows.map(({ route, contract }) => `| \`${route.replace(' ', ' ' + prefix)}\` | ${contract.response} |`).join('\n'));

  const pages = new Map<string, string>();
  function add(slug: string, title: string, body: string, metadata: Record<string, unknown> = {}) {
    if (pages.has(slug)) throw new Error(`Duplicate Auth page: ${slug}`);
    const front = {
      title, editUrl: 'https://github.com/Baseveo/baseveo-auth/edit/main/README.md',
      prev: false, next: false, ...metadata,
    };
    const fields = Object.entries(front).map(([name, value]) => name + ': ' + JSON.stringify(value));
    pages.set(slug, ['---', ...fields, '---', '', linkTopics(body.trim())].join('\n').trimEnd() + '\n');
  }

  add('', 'Auth API', '', { description: markdown.split('\n\n')[0], tableOfContents: false });
  for (const [slug, heading] of Object.entries(topics)) {
    const text = sections.get(heading);
    if (!text) throw new Error(`Missing Auth section: ${heading}`);
    if (slug === 'oauth') add(slug, heading, providerSections(text, sections.get('Configuration') ?? ''));
    else if (slug === 'errors') add(slug, heading, errorSections(text));
    else add(slug, heading, text.replace(/^### /gm, '## '));
  }
  for (const operation of operations) {
    const route = routes.get(operation.route);
    if (!route) throw new Error(`Missing Auth route: ${operation.route}`);
    routes.delete(operation.route);
    const { method, path, input, response } = route;
    const fields = [...input.matchAll(/[{,]\s*"([a-z_]+)"/g)].map(match => match[1]);
    for (const name of Object.keys(operation.body ?? {})) {
      if (!fields.includes(name)) throw new Error(`Unknown example field ${name} for ${operation.route}`);
    }
    for (const error of operation.errors ?? []) {
      if (!sections.get('Errors')?.includes('`' + error + '`')) throw new Error(`Unknown Auth error: ${error}`);
    }
    const statuses = responseList(response);
    if (!statuses.startsWith('- ')) throw new Error(`Missing status for ${operation.route}`);
    const notes = input.split('; ').slice(1).join('; ');
    add(operation.slug, operation.title, (notes ? notes + '\n\n' : '') + '## Responses\n\n' + statuses, {
      description: operation.summary, tableOfContents: false,
      authOperation: { method, path: prefix + path, input, response, fields: [...new Set(fields)] },
    });
  }
  if (routes.size) throw new Error(`Unmapped Auth routes: ${[...routes.keys()].join(', ')}`);
  return pages;
}
