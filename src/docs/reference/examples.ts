/** Build operation examples from the service contract and matching SDK snippets. */
import type { Entry, Field } from './catalog.ts';

/** Generated frontmatter for an HTTP operation or a WebSocket frame. */
export interface Request {
  method: string;
  path: string;
  keyless: boolean;
  response: string;
  message?: string;
  event?: string;
}

/** Select one statement from the SDK README, including multiline chains and callbacks. */
export function sdkStatement(markdown: string, section: string, selector: string) {
  const text = markdown.split('\n## ' + section + '\n')[1]?.split('\n## ')[0] ?? '';
  const statements = [...text.matchAll(/```ts\n([\s\S]*?)\n```/g)].flatMap(match =>
    match[1].split(/\n(?=const |await |room\.|subscription\.|\/\/)/)
      .map(statement => statement.trim().replace(/; *\/\/[^\n]*$/, ';'))
      .filter(statement => !statement.startsWith('//') && statement.endsWith(';')));
  const selected = statements.find(statement => statement.includes(selector));
  if (!selected) throw new Error('SDK example missing: ' + selector);
  if (!selector.startsWith('photos.')) return selected;
  const client = statements.find(statement => statement.startsWith('const photos ='));
  if (!client) throw new Error('Missing storage bucket initialization');
  return client + '\n' + selected;
}

/** Select the least privileged example credentials for the documented operation. */
export function accessFor(service: string, request: Request, operation: Entry) {
  if (service === 'meta') return 'Server only';
  if (request.method === 'WS') return 'WebSocket';
  if (request.keyless) return 'No API key';
  if (service === 'storage' && ['create-bucket', 'delete-bucket', 'update-bucket'].includes(operation.slug)) return 'Server only';
  return 'API key';
}

/** Render a concrete request with the same body and headers for both transports. */
export function httpExamples(service: string, request: Request, operation: Entry) {
  const access = accessFor(service, request, operation);
  const headers: string[] = [];
  if (access === 'Server only') headers.push('apikey: $SERVICE_ROLE_KEY');
  if (access === 'API key') headers.push('apikey: $ANON_KEY', 'Authorization: Bearer $ACCESS_TOKEN');
  const path = request.path.replace('{schema}', 'public').replace('{table}', 'todos')
    .replace('{function}', request.method === 'POST' ? 'add_todo' : 'search_todos')
    .replace('{bucket}', operation.slug === 'public-download' ? 'logos' : 'photos')
    .replace('{name}', operation.slug === 'public-download' ? 'logo.svg' :
      operation.slug === 'delete-file' ? 'alice/kitty.jpg' : request.path.includes('/upload/sign/') ? 'alice/avatar.png' : 'alice/cat.jpg');
  const query = operation.query ?? (operation.fields?.some(field => field.name === 'token') ? 'token=$SIGNED_TOKEN' : '');
  const target = path + (query ? '?' + query : '');
  const body = operation.body && JSON.stringify(operation.body, null, 2);
  const image = path.endsWith('.png') ? { mime: 'image/png', file: 'avatar.png' } : { mime: 'image/jpeg', file: 'photo.jpg' };
  if (operation.file) headers.push('Content-Type: ' + image.mime);
  if (operation.slug === 'read-function') headers.push('Prefer: count=exact');
  if (body) headers.push('Content-Type: application/json');
  const curl = [
    `curl -X ${request.method} "$BASEVEO_URL${target}"`,
    ...headers.map(header => `  -H "${header}"`),
    ...(body ? [`  --data '${body}'`] : []),
    ...(operation.file ? ['  --data-binary @' + image.file] : []),
  ].join(' \\\n');
  const payload = operation.file ? '<' + image.mime + ' bytes>' : body;
  const http = [`${request.method} ${target} HTTP/1.1`, 'Host: api.example.com', ...headers, ...(payload ? ['', payload] : [])].join('\n');
  return { curl, http };
}

/** Derive path and message fields directly from the documented route and JSON example. */
export function parameters(request: Request, operation: Entry, message?: Record<string, unknown>): Field[] {
  if (message) {
    return Object.entries(message).map(([name, value]) => ({
      name, location: 'Message', type: typeof value,
      requirement: ['type', 'id', 'table', 'topic', 'access_token'].includes(name) ||
        (name === 'event' && message.type === 'broadcast') ? 'Required' : 'Optional',
    }));
  }
  return [
    ...Array.from(request.path.matchAll(/\{(\w+)\}/g), match => ({
      name: match[1], location: 'Path', type: 'string', requirement: 'Required',
    })),
    ...operation.fields ?? [],
  ];
}
