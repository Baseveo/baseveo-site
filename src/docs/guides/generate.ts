/** Compile ordered chapters, preserving source links and the order of procedural code. */
import { guides } from './catalog.ts';

const examples: Record<string, string[]> = {
  'email': ['compose/.env'],
  'get-the-release': ['Check out the release', 'Set up this shell'],
  'health-probes': ['Probe the REST service', 'Expected response'],
  'start': ['Start the release', 'Check the Auth service'],
  'back-up': ['Create the backup'],
  'upgrade-a-cli-project': ['Restart with the new CLI'],
  'stopping': ['Stop the stack'],
  'run-the-released-images-on-a-server': ['Run released images'],
  'install-the-cli': ['Install the latest version', 'Or add it to your project'],
  'start-a-project': ['Create the project'],
  'create-a-table': ['Create a migration', 'Define the table and policy', 'Apply and generate types'],
  'call-it-from-your-app': ['Install dependencies', 'Query your table'],
};

function slugFor(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9 -]/g, '').replaceAll(' ', '-');
}

/** Split headings only outside fenced blocks, including shell comments. */
export function chapters(markdown: string) {
  const sections: { title: string; slug: string; anchors: string[]; lines: string[] }[] = [];
  let section = { title: '', slug: '', anchors: [] as string[], lines: [] as string[] };
  sections.push(section);
  let fenced = false;
  for (const line of markdown.split('\n')) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    if (!fenced && line.startsWith('## ')) {
      const title = line.slice(3).trim();
      const slug = slugFor(title);
      if (!slug || sections.some(item => item.slug === slug)) throw new Error('Duplicate or empty chapter: ' + title);
      section = { title, slug, anchors: [], lines: [] };
      sections.push(section);
    } else {
      if (!fenced && line.startsWith('### ')) section.anchors.push(slugFor(line.slice(4)));
      section.lines.push(line);
    }
  }
  if (fenced) throw new Error('Unclosed code block in guide');
  return sections;
}

/** Resolve the CLI startup example from its synced README, including in an offline build. */
export function withStartup(markdown: string, cli: string) {
  const startup = cli.match(/^```bash\ncd .+\nbaseveo init[^\n]*\nbaseveo start[^\n]*\n```$/m);
  if (!startup || !markdown.includes('<!-- cli:startup -->')) throw new Error('Review the CLI startup example');
  return markdown.replace('<!-- cli:startup -->', () => startup[0]);
}

/** Generate the index and a page per chapter, rejecting incomplete guides. */
export function guidePages(path: string, markdown: string) {
  const guide = guides.find(item => item.path === path);
  if (!guide) throw new Error('Unknown guide: ' + path);
  const root = '/docs/' + path + '/';
  const infra = path === 'self-hosting/docker-compose';
  const editUrl = 'https://github.com/Baseveo/' + (infra ? 'baseveo-infra/edit/main/' :
    'baseveo-site/edit/main/src/docs/guides/' + path.split('/')[1] + '/') + 'README.md';
  const [intro, ...sections] = chapters(markdown.replace(/^# .*\n+/, ''));
  const steps = sections.filter(item => item.slug !== 'license');
  if (!steps.length) throw new Error('No chapters for ' + path);
  const pages = new Map<string, string>();
  for (const section of [intro, ...steps]) {
    const { slug, title } = section;
    const metadata: Record<string, unknown> = {
      title: title || guide.title, editUrl, prev: false, next: false, tableOfContents: false,
    };
    let body = section.lines.join('\n').trim().replaceAll('](https://baseveo.com/docs/', '](/docs/');
    if (!body) throw new Error('Missing guide text: ' + path + '/' + slug);
    if (infra && !slug) body = body.split(' Helm charts')[0];
    if (!slug) {
      metadata.description = guide.summary;
      metadata.guideSteps = steps.map(({ title, slug, anchors }) => ({ title, slug, anchors }));
    }
    body = body.replace(/\]\(#([a-z0-9-]+)\)/g, (_, anchor: string) => {
      const target = steps.find(item => item.slug === anchor || item.anchors.includes(anchor));
      if (!target) throw new Error('Unknown guide link: ' + anchor);
      return '](' + root + target.slug + '/' + (target.slug === anchor ? '' : '#' + anchor) + ')';
    });
    const labels = examples[slug];
    if (labels) {
      const blocks: { title: string; language: string; code: string }[] = [];
      body = body.replace(/^```(bash|sql|ts|json)\n([\s\S]*?)\n```$/gm, (_, language: string, code: string) => {
        blocks.push({ title: labels[blocks.length], language, code });
        return '';
      }).trim().replace(/\n{3,}/g, '\n\n');
      if (blocks.length !== labels.length) throw new Error('Review guide examples: ' + slug);
      metadata.guideExamples = blocks;
    }
    const fields = Object.entries(metadata).map(([key, value]) => key + ': ' + JSON.stringify(value));
    pages.set(slug, ['---', ...fields, '---', '', body].join('\n').trimEnd() + '\n');
  }
  return pages;
}
