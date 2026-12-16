/** Build copyable examples from a documented Auth request and the SDK README. */
import type { Operation } from './catalog.ts';

/** Input parsed from a row in the Auth README. */
export interface RequestDetails {
  method: string;
  path: string;
  input: string;
  response: string;
  fields: string[];
}

/** Select the documented client call, keeping admin initialization on the server. */
export function sdkExample(markdown: string, method: string) {
  const section = markdown.split('## Authentication\n')[1]?.split('\n## ')[0] ?? '';
  const admin = method.startsWith('admin.');
  const call = 'await ' + (admin ? '' : 'baseveo.auth.') + method + '(';
  const lines = section.split('\n');
  const start = lines.findIndex(line => line.includes(call) && (method !== 'verifyOtp' || line.includes('magiclink')));
  if (start < 0) throw new Error('Missing SDK example for ' + method);
  const statement = lines.slice(start).join('\n').match(/^[\s\S]*?\);/)?.[0];
  if (!statement || statement.includes('\n```') || statement.includes('\nawait ')) throw new Error('Incomplete SDK example for ' + method);
  if (!admin) return statement.trim();
  const client = lines.find(line => line.startsWith('const admin = createClient('));
  if (!client) throw new Error('Missing server SDK initialization');
  return client + '\n' + statement;
}

/** Headers required through the public gateway, never its internal identity headers. */
export function accessFor(request: RequestDetails) {
  if (request.input.includes('service_role')) return 'Server only';
  if (request.input.includes('Authorization')) return 'Signed-in user';
  if (request.input.includes('without an API key') || request.path.endsWith('/.well-known/jwks.json')) return 'No API key';
  return 'API key';
}

/** Keep all credentials symbolic, including in the sample for a server-only operation. */
export function requestExamples(request: RequestDetails, operation: Operation) {
  const access = accessFor(request);
  const headers: string[] = [];
  if (access === 'Server only') headers.push('apikey: $SERVICE_ROLE_KEY');
  else if (access !== 'No API key') headers.push('apikey: $ANON_KEY');
  if (access === 'Signed-in user') headers.push('Authorization: Bearer $ACCESS_TOKEN');
  if (operation.body) headers.push('Content-Type: application/json');

  let path = request.path;
  if (operation.slug === 'authorize') {
    path = path.split('?')[0] + '?provider=github&code_challenge=$CODE_CHALLENGE&code_challenge_method=S256';
  }
  if (operation.slug === 'list-users') path = path.split('?')[0] + '?page=1&per_page=50&email=example.com';
  if (operation.slug === 'delete-user') path = path.replace('soft=false', 'soft=true');
  const body = operation.body && JSON.stringify(operation.body, null, 2);
  const curlPath = path.replace(/\{(\w+)\}/g, (_, field: string) => '$' + field.toUpperCase());
  const curl = [
    `curl -X ${request.method} "$BASEVEO_URL${curlPath}"`,
    ...headers.map(header => `  -H "${header}"`),
    ...(body ? [`  --data '${body}'`] : []),
  ].join(' \\\n');
  const http = [`${request.method} ${path} HTTP/1.1`, 'Host: api.example.com', ...headers, ...(body ? ['', body] : [])].join('\n');
  return { curl, http };
}

const objectFields = ['data', 'user_metadata', 'app_metadata'];
const booleanFields = ['create_user', 'email_confirm', 'soft', 'anonymous'];

/** Show where each value travels, including alternate email verification payloads. */
export function parameters(request: RequestDetails, operation: Operation) {
  const [path, query] = request.path.split('?');
  const fields = request.fields;
  const items = [
    ...Array.from(path.matchAll(/\{(\w+)\}/g), match => ({ name: match[1], location: 'Path' })),
    ...Array.from(new URLSearchParams(query), ([name]) => ({ name, location: 'Query' })),
    ...fields.map(name => ({ name, location: 'Body' })),
  ];
  return items.map(({ name, location }) => {
    let requirement = 'Required';
    if (location === 'Query' && !['grant_type', 'provider', 'code_challenge', 'code_challenge_method'].includes(name)) requirement = 'Optional';
    if (location === 'Body') {
      if (['redirect_to', 'data', 'create_user', 'friendly_name', 'issuer'].includes(name)) requirement = 'Optional';
      if (request.method === 'PUT') requirement = 'Optional';
      if (operation.slug === 'verify-email' && name !== 'type') requirement = 'Conditional';
      if (operation.slug === 'generate-link' && ['password', 'new_email'].includes(name)) requirement = 'Conditional';
    }
    const type = objectFields.includes(name) ? 'object' : booleanFields.includes(name) ? 'boolean'
      : ['page', 'per_page'].includes(name) ? 'integer' : 'string';
    return { name, location, type, requirement };
  });
}

/** Illustrative response excerpts. Empty bodies and redirects have no JSON preview. */
export function responseExample(request: RequestDetails) {
  const status = request.response.slice(0, 3);
  const anonymous = request.path.endsWith('/anonymous');
  const user = { id: '<user-id>', email: anonymous ? null : 'alice@example.com', is_anonymous: anonymous };
  const previews: Record<string, unknown> = {
    users: { users: [user], total: 1 },
    service: { service: 'auth', status: 'ok', version: 'dev' },
    providers: { providers: ['github'], signup_enabled: true, email_enabled: true },
    keys: { keys: [{ kid: '<key-id>', kty: 'AKP' }] },
    action_link: { action_link: '<link>', email_otp: '<code>', verification_type: 'recovery', user },
    remaining: { remaining: 0, created_at: null },
    codes: { codes: ['<recovery-code>', '…'] },
    id: request.response.includes('factor_type')
      ? { id: '<factor-id>', factor_type: 'totp', friendly_name: 'Phone', totp: { secret: '<secret>', uri: '<uri>', qr_code: '<svg>' } }
      : { id: '<challenge-id>', expires_at: 1800000300 },
  };
  const field = request.response.match(/^200 and `\{"(\w+)"/)?.[1];
  let value: unknown;
  if (/^20[01] and (?:a |a new |an `aal2` )session/.test(request.response)) {
    value = { access_token: '<access-token>', token_type: 'bearer', expires_in: 900, expires_at: 1800000900, refresh_token: '<refresh-token>', user };
  } else if (request.response.includes('and the user')) value = user;
  else if (field) value = previews[field];
  return value && typeof value === 'object' ? { status, json: JSON.stringify(value, null, 2) } : undefined;
}
