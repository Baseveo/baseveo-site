/** Task labels and illustrative values. Contracts are supplied by the synced service READMEs. */
import { sdk, cli } from './tools.ts';
import { groups as authGroups, topics as authTopics } from '../auth/catalog.ts';

/** One parameter presented in the operation details. */
export interface Field {
  name: string;
  type: string;
  location: string;
  requirement: string;
}

/** Presentation choices for one operation, indexed by its README route or message. */
export interface Entry {
  source?: string;
  route: string;
  slug: string;
  title: string;
  related: string[];
  errors: string[];
  fields?: Field[];
  query?: string;
  body?: unknown;
  file?: boolean;
  sample?: string;
  preview?: unknown;
  summary?: string;
}

/** Navigation shared by the reference index, sidebar and operation pages. */
export interface Reference {
  title: string;
  intro: string;
  quick: string[];
  groups: { title: string; entries: Entry[] }[];
  topics: Record<string, string>;
}

function field(location: string, name: string, type: string, required = false): Field {
  return { location, name, type, requirement: required ? 'Required' : 'Optional' };
}
const query = (name: string, type = 'string', required = false) => field('Query', name, type, required);
const body = (name: string, type = 'string', required = true) => field('Body', name, type, required);
const header = (name: string) => field('Header', name, 'string');

const settings = { errors: 'Errors', configuration: 'Configuration' };
const database = { ...settings, 'sql-interface': 'SQL interface' };
const selection = [query('select'), query('order'), query('limit', 'integer'), query('offset', 'integer')];
const write = [query('select'), header('Content-Profile'), header('Prefer')];
const filtered = [query('filters', 'expression', true), ...write];
const rowErrors = ['invalid_query', 'permission_denied', 'not_found'];
const rows = [{ id: 4, title: 'milk' }];
const bucket = { id: 'photos', public: false, file_size_limit: 5000000, allowed_mime_types: ['image/*'] };
const bucketLimits = [body('public', 'boolean', false), body('file_size_limit', 'integer | null', false), body('allowed_mime_types', 'string[] | null', false)];
const destination = [body('bucket'), body('from'), body('to'), body('to_bucket', 'string', false)];
const upload = [body('file', 'binary'), header('Content-Type'), header('Cache-Control'), header('X-Metadata')];
const fileErrors = ['not_found', 'permission_denied'];
const uploadErrors = ['file_too_large', 'invalid_input', 'permission_denied'];
const metadata = { bucket: 'photos', name: 'alice/cat.jpg', size: 8192, content_type: 'image/jpeg' };
const names = ['alice/copy.jpg', 'alice/other.jpg'];
const download = [query('download'), header('Range'), header('If-None-Match')];
const token = query('token', 'string', true);
const channelErrors = ['not_found', 'permission_denied', 'rate_limited'];
const serverErrors = ['forbidden', 'database_unavailable'];
const permissions = 'granting-access-to-files';
const tables = 'making-a-table-accessible';
const routines = 'making-a-function-callable';
const channels = ['protocol', 'public-channels', 'private-channels'];

/** Service-specific groups, quick links and README headings. */
export const references: Record<string, Reference> = {
  'js-sdk': sdk, cli,
  auth: {
    title: 'Auth API', intro: 'Choose how users sign in, manage sessions and protect accounts with a second factor.',
    quick: ['sign-up', 'sign-in', 'authorize'], topics: authTopics,
    groups: authGroups.map(group => ({
      title: group.title,
      entries: group.entries.map(({ route, title, slug }) => ({ route, title, slug, related: [], errors: [] })),
    })),
  },
  rest: {
    title: 'REST API', intro: 'Read and write Postgres rows, call functions and inspect the API available to your role.',
    quick: ['read-rows', 'parameters', 'call-function'],
    topics: {
      parameters: 'Parameters', headers: 'Headers', functions: 'Functions', 'openapi-description': 'OpenAPI description',
      [tables]: 'Making a table accessible', [routines]: 'Making a function callable', ...database, 'the-login-role': 'The login role',
    },
    groups: [
      { title: 'Tables & views', entries: [
        {
          route: 'GET /{table}', slug: 'read-rows', summary: 'Select columns, filter rows and sort the results. Only rows visible to the caller are returned.', title: 'Read rows', related: ['parameters', 'headers', tables],
          fields: [query('filters', 'expression'), ...selection, header('Accept-Profile'), header('Prefer')],
          query: 'select=id,title&done=is.false&order=id.desc&limit=20', sample: ".select('id,title')", preview: rows, errors: rowErrors,
        },
        {
          route: 'POST /{table}', slug: 'insert-rows', summary: 'Send one object or an array of rows. Use the Prefer header to decide how to handle conflicts.', title: 'Insert or upsert rows', related: ['headers', 'parameters', tables],
          fields: [body('rows', 'object | array'), ...write, query('on_conflict')], sample: '.insert([',
          query: 'select=id,title', body: [{ title: 'milk' }, { title: 'eggs' }], preview: [...rows, { id: 5, title: 'eggs' }],
          errors: ['conflict', 'invalid_input', ...rowErrors],
        },
        {
          route: 'PATCH /{table}', slug: 'update-rows', summary: 'Send only the columns to change. Include at least one filter to select the rows.', title: 'Update rows', related: ['parameters', 'headers', tables],
          fields: [body('changes', 'object'), ...filtered], query: 'id=eq.4', body: { done: true },
          sample: '.update({ done:', preview: [{ ...rows[0], done: true }], errors: ['missing_filter', ...rowErrors],
        },
        {
          route: 'PUT /{table}', slug: 'replace-row', summary: 'Supply every column and match each primary key with an equality filter.', title: 'Replace a row', related: ['headers', tables],
          fields: [query('primary key', 'eq filter', true), body('row', 'object')], query: 'id=eq.4',
          body: { id: 4, title: 'milk', done: false }, errors: ['invalid_put_filter', 'incomplete_row', 'primary_key_mismatch'],
        },
        {
          route: 'DELETE /{table}', slug: 'delete-rows', summary: 'Include at least one filter to select the rows to remove.', title: 'Delete rows', related: ['parameters', 'headers', tables],
          fields: filtered, query: 'id=eq.4', sample: ".delete().eq(", preview: rows, errors: ['missing_filter', ...rowErrors],
        },
      ] },
      { title: 'Functions', entries: [
        {
          route: 'POST /rpc/{function}', slug: 'call-function', summary: 'Pass a JSON object whose keys match the function arguments.', title: 'Call a function', related: ['functions', routines],
          fields: [body('arguments', 'object'), header('Content-Profile')], body: { title: 'milk' }, sample: ".rpc('add_todo'",
          preview: rows[0], errors: ['unknown_argument', 'permission_denied', 'not_found'],
        },
        {
          route: 'GET /rpc/{function}', slug: 'read-function', summary: 'Pass named arguments in the query string and filter the returned rows.', title: 'Call a read-only function', related: ['functions', 'parameters', routines],
          fields: [query('argument', 'named value'), ...selection], query: 'term=milk&select=id,title&done=is.false&order=id.desc&limit=10',
          sample: ".rpc('search_todos'", preview: rows, errors: ['method_not_allowed', 'unknown_argument', 'permission_denied'],
        },
      ] },
      { title: 'Discovery', entries: [
        { route: 'GET /', slug: 'openapi', summary: 'Discover which tables and functions the caller can access in a schema.', title: 'Get the OpenAPI schema', related: ['openapi-description', 'headers'], fields: [header('Accept-Profile')], errors: ['not_acceptable'] },
      ] },
    ],
  },
  storage: {
    title: 'Storage API', intro: 'Manage buckets, transfer files and share temporary access with signed URLs.',
    quick: ['upload', 'list-files', 'sign-download'],
    topics: { 'file-metadata': 'File metadata', 'searching-and-sorting-files': 'Searching and sorting files', 'bucket-limits': 'Bucket limits', 'signed-urls': 'Signed URLs', [permissions]: 'Granting access to files', ...database },
    groups: [
      { title: 'Files', entries: [
        {
          route: 'POST /object/{bucket}/{name}', slug: 'upload', summary: 'Send the raw file as the request body. Set X-Upsert to true to replace an existing file.', title: 'Upload a file', related: ['file-metadata', 'bucket-limits', permissions],
          file: true, fields: [...upload, header('X-Upsert')], sample: 'photos.upload(', errors: ['already_exists', ...uploadErrors],
        },
        { route: 'GET /object/{bucket}/{name}', slug: 'download', summary: 'Read a file with the permissions of the current caller.', title: 'Download a file', related: ['file-metadata', permissions], fields: download, sample: 'photos.download(', errors: fileErrors },
        { route: 'GET /info/{bucket}/{name}', slug: 'file-info', summary: 'Inspect the file size and content type without transferring the file.', title: 'Read file metadata', related: ['file-metadata', permissions], sample: 'photos.info(', preview: metadata, errors: fileErrors },
        {
          route: 'GET /list/{bucket}', slug: 'list-files', summary: 'Limit the results to a folder with a prefix such as alice/.', title: 'List files', related: ['search-files', 'file-metadata', permissions],
          fields: [query('prefix'), query('limit', 'integer'), query('offset', 'integer')], query: 'prefix=alice/&limit=50',
          sample: 'photos.list(', preview: [metadata], errors: ['invalid_input', 'permission_denied'],
        },
        {
          route: 'GET /list/{bucket}?search', slug: 'search-files', title: 'Search and sort files',
          summary: 'Use search, sort, order or after to request a page of files. Pass next_after as after to read the next page.',
          related: ['list-files', 'searching-and-sorting-files', permissions],
          fields: [query('prefix'), query('search'), query('sort'), query('order'), query('limit', 'integer'), query('after')],
          query: 'prefix=alice/&search=cat&sort=size&order=desc&limit=50',
          preview: { objects: [metadata], next_after: null }, errors: ['invalid_input', 'permission_denied'],
        },
        {
          route: 'POST /move', slug: 'move', summary: 'Change the file name or move the file to another bucket.', title: 'Move a file', related: [permissions, 'bucket-limits'], fields: destination,
          body: { bucket: 'photos', from: 'alice/cat.jpg', to: 'alice/kitty.jpg' }, sample: 'photos.move(', errors: fileErrors,
        },
        {
          route: 'POST /copy', slug: 'copy', summary: 'Create an independent copy in the same bucket or a different one.', title: 'Copy a file', related: [permissions, 'bucket-limits'], fields: destination,
          body: { bucket: 'photos', from: 'alice/kitty.jpg', to: 'alice/copy.jpg' }, sample: 'photos.copy(', errors: fileErrors,
        },
        { route: 'DELETE /object/{bucket}/{name}', slug: 'delete-file', summary: 'Remove one file by its full path inside the bucket.', title: 'Delete a file', related: [permissions], sample: "photos.remove('", errors: fileErrors },
        {
          route: 'DELETE /object/{bucket}', slug: 'delete-files', summary: 'Remove up to 1,000 files in one bucket and see which ones were deleted.', title: 'Delete multiple files', related: [permissions],
          fields: [body('names', 'string[]')], body: { names }, sample: 'photos.remove([', errors: ['invalid_input', 'permission_denied'],
        },
      ] },
      { title: 'Signed & public URLs', entries: [
        {
          route: 'POST /sign/{bucket}/{name}', slug: 'sign-download', summary: 'Share a specific version of a file for up to seven days.', title: 'Sign a download URL', related: ['signed-urls', permissions],
          fields: [body('expires_in', 'integer')], body: { expires_in: 3600 }, sample: 'photos.createSignedUrl(',
          preview: { signed_url: '/sign/photos/alice/cat.jpg?token=<token>' }, errors: fileErrors,
        },
        {
          route: 'POST /sign/{bucket}', slug: 'sign-downloads', summary: 'Request temporary links for up to 1,000 files in the same bucket.', title: 'Sign multiple URLs', related: ['signed-urls', permissions],
          fields: [body('names', 'string[]'), body('expires_in', 'integer')], body: { names: ['a.jpg', 'b.jpg'], expires_in: 3600 },
          sample: 'photos.createSignedUrls(', preview: [{ name: 'a.jpg', signed_url: '/sign/photos/a.jpg?token=<token>' }], errors: ['invalid_input'],
        },
        { route: 'GET /sign/{bucket}/{name}', slug: 'signed-download', summary: 'Use the signed link before it expires. Replacing or deleting the file invalidates the link.', title: 'Use a download URL', related: ['signed-urls'], fields: [token], errors: ['invalid_signature', 'not_found'] },
        {
          route: 'POST /upload/sign/{bucket}/{name}', slug: 'sign-upload', summary: 'Issue a single-use link that expires after two hours.', title: 'Sign an upload URL', related: ['signed-urls', permissions],
          fields: [body('upsert', 'boolean', false)], body: { upsert: false }, sample: 'photos.createSignedUploadUrl(',
          preview: { signed_url: '/upload/sign/photos/alice/avatar.png?token=<token>', token: '<token>' }, errors: ['invalid_input'],
        },
        {
          route: 'PUT /upload/sign/{bucket}/{name}', slug: 'signed-upload', summary: 'Send the file directly to the signed URL. Even a refused upload consumes the token.', title: 'Use an upload URL', related: ['signed-urls', 'bucket-limits'],
          file: true, fields: [token, ...upload], sample: 'photos.uploadToSignedUrl(', errors: ['invalid_signature', ...uploadErrors],
        },
        { route: 'GET /public/{bucket}/{name}', slug: 'public-download', summary: 'Use a public bucket URL in a browser. The SDK builds the URL locally.', title: 'Download a public file', related: ['file-metadata'], sample: '.getPublicUrl(', errors: ['not_found'] },
      ] },
      { title: 'Buckets', entries: [
        {
          route: 'POST /bucket', slug: 'create-bucket', summary: 'Choose a bucket ID, visibility and optional upload restrictions.', title: 'Create a bucket', related: ['bucket-limits', permissions],
          fields: [body('id'), ...bucketLimits], body: bucket, sample: '.createBucket(', errors: ['already_exists', 'invalid_input'],
        },
        { route: 'GET /bucket', slug: 'list-buckets', summary: 'Find the buckets available to your application.', title: 'List buckets', related: [permissions], errors: ['permission_denied'] },
        { route: 'GET /bucket/{bucket}', slug: 'get-bucket', summary: 'Inspect visibility and upload limits for one bucket.', title: 'Get a bucket', related: ['bucket-limits', permissions], sample: '.getBucket(', errors: ['bucket_not_found'] },
        {
          route: 'PUT /bucket/{bucket}', slug: 'update-bucket', summary: 'Send only the settings to change. Use null to remove a limit.', title: 'Update a bucket', related: ['bucket-limits', permissions],
          fields: bucketLimits, body: { file_size_limit: null }, sample: '.updateBucket(', errors: ['bucket_not_found', 'invalid_input'],
        },
        { route: 'POST /bucket/{bucket}/empty', slug: 'empty-bucket', summary: 'Delete files allowed by the caller’s policies while keeping the bucket.', title: 'Empty a bucket', related: [permissions], sample: '.emptyBucket(', preview: { deleted: 2 }, errors: ['permission_denied'] },
        { route: 'DELETE /bucket/{bucket}', slug: 'delete-bucket', summary: 'Empty the bucket before removing it.', title: 'Delete a bucket', related: [permissions], sample: '.deleteBucket(', errors: ['bucket_not_empty', 'permission_denied'] },
      ] },
    ],
  },
  meta: {
    title: 'Meta API', intro: 'Inspect the Postgres catalog and run SQL from a trusted server. Every request requires the service role and must omit the user token.',
    quick: ['list-tables', 'list-policies', 'query'],
    topics: { 'applied-migrations': 'Applied migrations', 'saved-scripts': 'Saved scripts', 'request-bodies': 'Request bodies', response: 'Response', 'running-scripts-and-statements': 'Running scripts and statements', ...settings },
    groups: [
      { title: 'Database catalog', entries: [
        {
          route: 'GET /migrations', slug: 'list-migrations', title: 'List applied migrations',
          summary: 'Read the migrations recorded by baseveo db push in version order.', related: ['applied-migrations'],
          fields: [query('limit', 'integer'), query('after')], query: 'limit=2', errors: ['invalid_input', ...serverErrors],
        },
        { route: 'GET /schemas', slug: 'schemas', summary: 'Discover the schemas available for inspection.', title: 'List schemas', related: ['configuration'], errors: serverErrors },
        { route: 'GET /schemas/{schema}/tables', slug: 'list-tables', summary: 'Inspect columns, keys, constraints and publication settings in one schema.', title: 'List tables and views', related: ['schemas'], errors: ['not_found', ...serverErrors] },
        { route: 'GET /schemas/{schema}/policies', slug: 'list-policies', summary: 'See which roles and commands each row security policy covers.', title: 'List row policies', related: ['list-tables'], errors: ['not_found', ...serverErrors] },
      ] },
      { title: 'SQL', entries: [
        {
          route: 'POST /query', slug: 'query', summary: 'Send either a SQL script, a parameterized statement or a batch of statements.', title: 'Run SQL', related: ['request-bodies', 'response', 'running-scripts-and-statements', 'saved-scripts'],
          fields: [body('query', 'string', false), body('params', '(string | null)[]', false), body('statements', 'array', false)],
          body: { query: 'SELECT $1::text AS title', params: ['milk'] },
          preview: { results: [{ command: 'SELECT 1', columns: [{ name: 'title', type: 'text' }], rows: [['milk']], truncated: false }] },
          errors: ['invalid_query', 'query_failed', 'statement_timeout', 'forbidden'],
        },
      ] },
    ],
  },
  realtime: {
    title: 'Realtime API', intro: 'Open a WebSocket, subscribe to Postgres changes or share messages and presence in a channel.',
    quick: ['subscribe', 'join', 'broadcast'],
    topics: { protocol: 'Protocol', filters: 'Filters', 'making-a-table-realtime': 'Making a table realtime', 'public-channels': 'Public channels', 'private-channels': 'Private channels', 'server-rendered-pages': 'Pages of server-rendered applications', ...database, running: 'Running' },
    groups: [
      { title: 'Connection', entries: [
        { route: 'WS auth', slug: 'authenticate', title: 'Authenticate a socket', summary: 'Send a user token on an open connection. Send an empty token to sign out.', related: ['protocol'], errors: ['invalid_token', 'token_expired'] },
        { route: 'WS ping', slug: 'ping', title: 'Check the connection', summary: 'Send a ping and match the pong by its reference.', related: ['protocol'], errors: ['rate_limited'] },
      ] },
      { title: 'Row changes', entries: [
        { route: 'WS subscribe', slug: 'subscribe', title: 'Subscribe to rows', summary: 'Listen for row changes on a published table. The server checks visibility for each subscriber.', sample: 'const subscription =', related: ['filters', 'making-a-table-realtime', 'protocol'], errors: ['invalid_filter', 'table_not_published', 'no_primary_key', 'permission_denied'] },
        { route: 'WS unsubscribe', slug: 'unsubscribe', title: 'Stop a subscription', summary: 'Send the ID of the subscription to stop receiving its changes.', sample: 'subscription.unsubscribe()', related: ['subscribe', 'protocol'], errors: ['not_found'] },
      ] },
      { title: 'Channels & presence', entries: [
        { route: 'WS join', slug: 'join', title: 'Join a channel', summary: 'Join a topic for broadcast and presence. Choose a private channel for policy checks.', sample: 'const room =', related: channels, errors: ['duplicate_id', 'permission_denied'] },
        { route: 'WS broadcast', slug: 'broadcast', title: 'Broadcast a message', summary: 'Send a named event to a channel you have joined.', sample: 'await room.send(', related: channels, errors: channelErrors },
        { route: 'WS track', slug: 'track', title: 'Track presence', summary: 'Publish or replace your presence on a joined channel.', related: channels, errors: channelErrors },
        { route: 'WS untrack', slug: 'untrack', title: 'Stop tracking presence', summary: 'Remove your presence while staying in the channel.', related: channels, errors: channelErrors },
        { route: 'WS leave', slug: 'leave', title: 'Leave a channel', summary: 'Leave a joined channel by ID.', sample: 'room.unsubscribe()', related: channels, errors: ['not_found'] },
      ] },
    ],
  },
  gateway: {
    title: 'Gateway', intro: 'Find the public URL of each service, check availability and understand how the gateway handles identity and rate limits.',
    quick: ['routes', 'health', 'errors'],
    topics: {
      routes: 'Routes', profiles: 'Profiles', 'what-each-request-goes-through': 'What each request goes through', ...settings,
      'server-rendered-applications': 'Server-rendered applications', 'edge-functions': 'Edge functions', 'behind-a-reverse-proxy': 'Behind a reverse proxy', running: 'Running', 'known-limitations': 'Known limitations',
    },
    groups: [{ title: 'Health checks', entries: [
      { route: 'GET /healthz', slug: 'health', summary: 'Check the gateway status and version. Each upstream service has its own probe.', title: 'Check gateway health', related: ['routes', 'what-each-request-goes-through'], errors: [] },
    ] }],
  },
};

/** Locate the service owning a Starlight entry, leaving guides untouched. */
export function referenceFor(id: string) {
  const [docs, section, service, slug] = id.split('/');
  if (docs !== 'docs' || section !== 'reference' || !Object.hasOwn(references, service)) return;
  const reference = references[service];
  const root = '/docs/reference/' + service + '/';
  const group = reference.groups.find(group => group.entries.some(item => item.slug === slug));
  return { ...reference, tool: reference === cli || reference === sdk, root, service, slug, group, operation: group?.entries.find(item => item.slug === slug) };
}
