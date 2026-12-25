/** Compile the service contracts without executing any of their examples. */
import { references, type Entry } from './catalog.ts';

/** The part of an operation supplied by the service README. */
export interface Contract {
  method: string;
  path: string;
  effect: string;
  response: string;
  note?: string;
  message?: string;
  event?: string;
}

function add(routes: Map<string, Contract>, contract: Contract) {
  const [path, query] = contract.path.split('?');
  const route = contract.method + ' ' + path;
  // Storage changes the response shape when any paging selector is present, even empty.
  const params = new URLSearchParams(query);
  const paged = route === 'GET /list/{bucket}' && ['search', 'sort', 'order', 'after'].some(name => params.has(name));
  const key = paged ? route + '?search' : route;
  if (routes.has(key)) throw new Error('Duplicate route: ' + key);
  routes.set(key, contract);
}

/** A method table may have a separate status column or document only the result. */
export function readTable(table: string) {
  const routes = new Map<string, Contract>();
  const [header, , ...rows] = table.trim().split('\n');
  if (!/^\| Method \| Effect \|(?: Success \|)?$/.test(header)) throw new Error('Missing API method table');
  for (const row of rows) {
    const cells = row.split(' | ');
    const match = /^\| `([A-Z]+) (\/[^`]*)`$/.exec(cells[0]);
    if (!match || cells.length !== (header.includes('Success') ? 3 : 2) || !row.endsWith(' |')) {
      throw new Error('Malformed operation: ' + row);
    }
    const [, method, path] = match;
    const effect = cells[1].replace(/ \|$/, '');
    const response = cells[2]?.replace(/ \|$/, '') ?? '';
    if (!effect || (cells[2] && !/^[2-5]\d\d\b/.test(response))) throw new Error('Missing result: ' + row);
    add(routes, { method, path, effect, response });
  }
  return routes;
}

const replies: Record<string, string> = {
  auth: 'authenticated', subscribe: 'subscribed', unsubscribe: 'unsubscribed', join: 'joined',
  broadcast: 'ack', track: 'ack', untrack: 'ack', leave: 'left', ping: 'pong',
};

/** Read JSON frames, including server events that span several lines. */
export function readProtocol(protocol: string) {
  const socket = protocol.match(/ws:\/\/<project>(\/[^?]+)\?apikey=<key>/)?.[1];
  const blocks = [...protocol.matchAll(/```json\n([\s\S]*?)\n```/g)].map(match => match[1]);
  if (!socket || !blocks.length) throw new Error('Missing WebSocket connection or client messages');
  const routes = new Map<string, Contract>();
  for (const message of blocks[0].split('\n')) {
    const type = message.match(/^\{"type":\s*"(\w+)"/)?.[1];
    if (!type || !Object.hasOwn(replies, type)) throw new Error('Unknown client frame: ' + message);
    const reply = replies[type];
    const replyShape = protocol.match(new RegExp('`(' + reply + '(?: [{][^`]*[}])?)`'))?.[1];
    if (!replyShape) throw new Error('Missing WebSocket reply: ' + reply);
    const response = '`' + replyShape + '`' + (reply === 'ack' ? ' when the message includes a `ref`.' : '');
    const effect = type === 'subscribe' ? 'Subscription:' : ['join', 'broadcast', 'track', 'untrack'].includes(type) ? 'Channel:' : '';
    const eventType = { subscribe: 'change', join: 'presence_state', broadcast: 'broadcast', track: 'presence_diff', untrack: 'presence_diff' }[type];
    const event = eventType && blocks.slice(1).flatMap(block => block.split(/\n(?=\{)/))
      .find(frame => frame.startsWith('{"type": "' + eventType + '"'));
    if (eventType && !event) throw new Error('Missing server example: ' + eventType);
    add(routes, {
      method: 'WS', path: type, response, message, event,
      effect: effect ? protocol.split('\n\n').find(text => text.startsWith(effect)) ?? '' : '',
    });
  }
  return { routes, socket };
}

function contracts(service: string, sections: Map<string, string>) {
  if (service === 'realtime') {
    const { routes, socket } = readProtocol(sections.get('Protocol') ?? '');
    return { routes, prefix: socket };
  }
  if (service === 'gateway') {
    const source = sections.get('Routes') ?? '';
    const probe = source.match(/`GET (\/healthz)` answers without a key[^`]+`(\{[^`]+\})`/);
    if (!probe) throw new Error('Missing gateway health probe');
    const routes = new Map<string, Contract>();
    add(routes, { method: 'GET', path: probe[1], response: 'Gateway status and build version.', effect: 'Check the gateway itself without an API key.', event: probe[2] });
    return { routes, prefix: '' };
  }
  const [intro, table, ...notes] = (sections.get('API') ?? '').split('\n\n');
  const prefix = intro.match(/`(\/\w+\/v\d+)`/)?.[1];
  if (!prefix || !prefix.startsWith('/' + service + '/')) throw new Error('Missing gateway prefix for ' + service);
  if (service === 'meta' && !intro.includes('`service_role`')) throw new Error('Check Meta access requirements');
  // Meta links to a separate table of saved-script methods, rendered as its own topic.
  const operations = service === 'meta' && sections.has('Saved scripts')
    ? table?.split('\n').filter(row => !(row.startsWith('| `/studio/folders`, `/studio/scripts` | ') && row.includes('](#saved-scripts)'))).join('\n')
    : table;
  const routes = readTable(operations ?? '');
  if (service === 'rest') {
    const upsert = sections.get('Headers')?.split('\n\n').find(text => text.startsWith('Upsert:'));
    const replace = upsert?.match(/`PUT (\/\{table\}\?[^`]+)` (.+)/);
    if (!replace) throw new Error('Missing REST replacement contract');
    add(routes, { method: 'PUT', path: replace[1], effect: replace[2], response: 'The affected rows.' });
    const tableResponse = notes[0]?.match(/^Every method on a table [^.]+\./)?.[0];
    if (!tableResponse) throw new Error('Missing REST table response');
    for (const contract of routes.values()) {
      if (contract.path.split('?')[0] === '/{table}') contract.note = tableResponse;
    }
    sections.set('Parameters', [...notes, sections.get('Parameters')].join('\n\n'));
  }
  if (service === 'storage') sections.set('File metadata', [...notes, sections.get('File metadata')].join('\n\n'));
  return { routes, prefix };
}

function operationBody(service: string, operation: Entry, contract: Contract) {
  const { response, effect } = contract;
  if (service === 'realtime') return [effect, '## Server reply', response].filter(Boolean).join('\n\n');
  if (service === 'meta') {
    if (operation.slug === 'query') return 'Send `query` with optional `params` or a `statements` array. Pass values separately as strings or `null`.\n\n## Response\n\n' + effect;
    const result = effect.replace(/, (?=columns \(|foreign keys \(|`(?:unique_constraints|check_constraints|constraints)` \()/g, '\n- ')
      .replace('; 404 ', '\n\n`404` ');
    return '## Response\n\n' + result[0].toUpperCase() + result.slice(1);
  }
  if (service === 'gateway') return '## Response\n\n' + response;
  const details = operation.slug === 'copy' ? 'Copies the source to a new file using the [move request body](../move/).' : effect;
  const result = (details[0].toUpperCase() + details.slice(1))
    .replace('see "Searching and sorting files"', 'see [Searching and sorting files](../searching-and-sorting-files/)');
  if (!/^\d{3}/.test(response)) return result + '\n\n## Response\n\n' + response;
  const statuses = response.split(/, (?=\d{3}\b)/).map((part, index) => {
    const status = part.match(/^(\d{3})(?: and | )?(.*)$/);
    if (!status) return part;
    const [, code, description] = status;
    const text = index === 0 ? result + (description ? '\n\n  Returns ' + description : '') : description;
    return '- `' + code + '` ' + text;
  });
  return '## Responses\n\n' + statuses.join('\n');
}

/** Resolve every operation and topic before sync writes any of the reference files. */
export function servicePages(service: string, markdown: string) {
  const reference = references[service];
  const sections = new Map<string, string>();
  for (const section of markdown.split(/^###? /m).slice(1)) {
    const [heading, ...lines] = section.split('\n');
    sections.set(heading, lines.join('\n').trim());
  }
  const { routes, prefix } = contracts(service, sections);
  const pages = new Map<string, string>();
  function page(slug: string, title: string, body: string, extra: Record<string, unknown> = {}) {
    if (pages.has(slug)) throw new Error('Duplicate page: ' + slug);
    const metadata = { title, editUrl: `https://github.com/Baseveo/baseveo-${service}/edit/main/README.md`, prev: false, next: false, ...extra };
    const fields = Object.entries(metadata).map(([name, value]) => name + ': ' + JSON.stringify(value));
    let linked = body.replace(/\]\(#([a-z-]+)\)/g, '](../$1/)').replace(/see "Errors"/gi, 'see [Errors](../errors/)');
    if (service === 'realtime') linked = linked.replaceAll('see "Filters"', 'see [Filters](../filters/)');
    pages.set(slug, ['---', ...fields, '---', '', linked].join('\n').trimEnd() + '\n');
  }
  page('', reference.title, '', { description: markdown.split('\n\n')[0], tableOfContents: false });
  for (const [slug, heading] of Object.entries(reference.topics)) {
    let source = sections.get(heading);
    if (!source) throw new Error(`Missing ${service} section: ${heading}`);
    if (service === 'gateway' && slug === 'routes') {
      source = source.replace(/\| (auth|rest|realtime|storage|meta) \|/g, '| [$1](/docs/reference/$1/) |');
    }
    if (service === 'rest' && slug === 'parameters') {
      source = source.replace('- Filters `', '\n## Filters\n\n- Filters `').replace('- `order=column', '\n## Order and pagination\n\n- `order=column');
    }
    page(slug, heading, source);
  }
  for (const operation of reference.groups.flatMap(group => group.entries)) {
    const contract = routes.get(operation.route);
    if (!contract) throw new Error(`Missing ${service} operation: ${operation.route}`);
    routes.delete(operation.route);
    for (const code of operation.errors) {
      if (!markdown.includes('`' + code + '`')) throw new Error(`Unknown ${service} error: ${code}`);
    }
    const { method, path, response, message, event } = contract;
    const keyless = service === 'gateway' || contract.effect.includes('without a key or identity');
    if (service === 'storage') {
      const publicRoute = ['signed-download', 'signed-upload', 'public-download'].includes(operation.slug);
      if (publicRoute !== keyless) throw new Error('Review Storage credentials for ' + operation.route);
      for (const name of new URLSearchParams(path.split('?')[1]).keys()) {
        if (!operation.fields?.some(field => field.location === 'Query' && field.name === name)) {
          throw new Error('Undocumented Storage parameter: ' + name);
        }
      }
    }
    const body = operationBody(service, operation, contract);
    page(operation.slug, operation.title, contract.note ? body + '\n\n' + contract.note : body, {
      tableOfContents: false, description: operation.summary ?? operation.title,
      apiOperation: { method, path: message ? prefix : prefix + path.split('?')[0], response, message, event,
        keyless },
    });
  }
  if (routes.size) throw new Error(`Unmapped ${service} operations: ${[...routes.keys()].join(', ')}`);
  return pages;
}
