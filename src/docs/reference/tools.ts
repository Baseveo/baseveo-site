/** Reading paths for the developer tools. Source headings and commands are checked on sync. */
import type { Entry, Reference } from './catalog.ts';

function lesson(slug: string, title: string, heading: string, summary: string, related: string[]): Entry {
  return { slug, title, route: 'TS', source: heading, summary, related, errors: [] };
}

function command(name: string, related: string[]): Entry {
  return { slug: name.replaceAll(' ', '-'), title: name, route: '$', related, errors: [] };
}

/** SDK reading order, independent of the order of the README headings. */
export const sdk: Reference = {
  title: 'JavaScript SDK',
  intro: 'Connect your app to Baseveo with @baseveo/baseveo-js. Start with a client, then choose a task.',
  quick: ['getting-started', 'authentication', 'tables'],
  groups: [
    { title: 'Client', entries: [
      lesson('getting-started', 'Create a client', 'Getting started', 'Install the package and connect to your project with its URL and anon key.', ['results-and-errors', 'versions']),
      lesson('results-and-errors', 'Handle results and errors', 'Results and errors', 'Check the error before using the returned data.', ['tables', 'getting-started']),
      lesson('cancelling-and-timeouts', 'Cancel requests and set timeouts', 'Cancelling and timeouts', 'Stop a request that is no longer needed or takes too long.', ['results-and-errors', 'files']),
    ] },
    { title: 'Authentication', entries: [
      lesson('authentication', 'Users and sessions', 'Authentication', 'Sign users in with a password, update their profile and listen for session changes.', ['email-links-and-codes', 'oauth', 'auth/']),
      lesson('email-links-and-codes', 'Email links and codes', 'Email links and codes', 'Request a sign-in or recovery email and verify the link or code.', ['authentication', 'auth/verify-email']),
      lesson('oauth', 'OAuth', 'OAuth', 'Redirect to a provider and exchange the returned code for a session.', ['authentication', 'auth/authorize']),
      lesson('second-factor-totp', 'Second factor and recovery', 'Second factor (TOTP)', 'Enroll a device, verify a code and prepare recovery codes.', ['authentication', 'auth/second-factor']),
      lesson('anonymous-sign-in', 'Anonymous sign-in', 'Anonymous sign-in', 'Start a session before asking for an email address.', ['authentication', 'auth/sign-up']),
      lesson('administration', 'Manage users', 'Administration', 'Manage accounts from a trusted server.', ['authentication', 'auth/']),
    ] },
    { title: 'Postgres', entries: [
      lesson('tables', 'Read and write rows', 'Tables', 'Choose a table with from(), then chain a selection, insert, update or delete.', ['filters', 'relations', 'writes', 'rest/read-rows']),
      lesson('filters', 'Filter and search', 'Filters', 'Narrow a query with comparisons, patterns or full-text search.', ['tables', 'rest/parameters']),
      lesson('relations', 'Relations and pagination', 'Relations', 'Select related rows, count matches and limit the result range.', ['tables', 'filters', 'rest/parameters']),
      lesson('writes', 'Upserts and returning rows', 'Writes', 'Handle conflicts or skip returning rows after a write.', ['tables', 'rest/insert-rows']),
      lesson('validation', 'Validate rows with Zod', 'Validation', 'Check the shape of the rows returned by a query.', ['generated-types', 'cli/gen-types']),
      lesson('functions', 'Call Postgres functions', 'Postgres functions', 'Call a Postgres function by name or use a generated definition.', ['generated-types', 'rest/call-function']),
      lesson('generated-types', 'Generate types', 'Generated types', 'Use the CLI to generate types for your database.', ['cli/gen-types', 'validation', 'numbers']),
      lesson('numbers', 'Exact numbers', 'Numbers', 'Read and send numeric and bigint values as strings, without losing digits.', ['generated-types', 'tables']),
    ] },
    { title: 'Edge functions', entries: [
      lesson('edge-functions', 'Call edge functions', 'Edge functions', 'Call the TypeScript functions of your project as the signed-in user.', ['results-and-errors', 'authentication', 'cli/edge-functions']),
    ] },
    { title: 'Storage', entries: [
      lesson('files', 'Work with files', 'Files', 'Upload, read and organize files in a bucket.', ['searching-and-sorting-files', 'signed-urls', 'buckets', 'storage/upload']),
      lesson('searching-and-sorting-files', 'Search and sort files', 'Searching and sorting files', 'Search in a folder, sort the results and read them page by page.', ['files', 'storage/search-files']),
      lesson('signed-urls', 'Signed URLs', 'Signed URLs', 'Share temporary download or upload access to a file.', ['files', 'storage/signed-urls']),
      lesson('buckets', 'Manage buckets', 'Buckets', 'Create buckets and set limits on file sizes and types.', ['files', 'storage/bucket-limits']),
    ] },
    { title: 'Realtime', entries: [
      lesson('realtime', 'Subscribe to rows', 'Realtime', 'Listen for database changes and handle interruptions.', ['channels-broadcast-and-presence', 'outside-a-browser', 'realtime/subscribe']),
      lesson('channels-broadcast-and-presence', 'Broadcast and presence', 'Channels: broadcast and presence', 'Join a channel, send events and track who is online.', ['realtime', 'realtime/join']),
      lesson('server-rendered-pages', 'Server-rendered applications', 'In the pages of a server-rendered application', 'Connect a page to Realtime with tokens from its own server.', ['realtime', 'auth/server-rendered-sessions']),
      lesson('outside-a-browser', 'Server connections', 'Outside a browser', 'Provide a WebSocket implementation for a server runtime.', ['realtime', 'realtime/protocol']),
    ] },
  ],
  topics: { versions: 'Versions' },
};

/** Commands are identified by their names, with syntax and flags supplied by the CLI. */
export const cli: Reference = {
  title: 'CLI', intro: 'Run a local project, manage database migrations and generate TypeScript types with the baseveo command.',
  quick: ['starting-a-project', 'db-push', 'gen-types'],
  groups: [
    { title: 'Local project', entries: [
      command('init', ['starting-a-project', 'start']),
      command('start', ['profiles', 'service-images', 'status', 'stop']),
      command('status', ['start', 'stop']),
      command('stop', ['start', 'status']),
    ] },
    { title: 'Database', entries: [
      command('migration new', ['db-push', 'db-dump']),
      command('db push', ['migration-new', 'production']),
      command('db reset', ['seed-file-and-dump', 'service-images']),
      command('db dump', ['seed-file-and-dump', 'migration-new']),
    ] },
    { title: 'TypeScript', entries: [command('gen types', ['types-for-the-sdk', 'js-sdk/generated-types'])] },
    { title: 'Edge functions', entries: [
      command('functions', ['edge-functions', 'deploy-from-git', 'doctor', 'js-sdk/edge-functions']),
      command('doctor', ['edge-functions', 'start']),
    ] },
    { title: 'About the CLI', entries: [command('licenses', ['installing'])] },
  ],
  topics: {
    installing: 'Installing', 'starting-a-project': 'Starting a project', commands: 'Commands', profiles: 'Profiles', 'edge-functions': 'Edge functions', 'deploy-edge-functions-to-a-server': 'Deploy edge functions to a server', 'deploy-from-git': 'Deploy from Git',
    'seed-file-and-dump': 'Seed file and dump', 'types-for-the-sdk': 'Types for the SDK',
    'server-rendered-applications': 'Server-rendered applications',
    production: 'Production', 'service-images': 'Service images',
  },
};

/** Keep each table operation independently copyable, including multiline chains. */
export function tableExamples(code: string) {
  return code.split(/\n(?=await baseveo\b)/).map(statement => {
    const method = statement.match(/\.(insert|update|delete|select)\(/)?.[1];
    if (!method) throw new Error('Review SDK table example: ' + statement);
    return { label: method[0].toUpperCase() + method.slice(1), statement };
  });
}
