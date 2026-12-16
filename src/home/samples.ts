/**
 * Code shown on the home page. Every call exists in @baseveo/baseveo-js: check its README when
 * the SDK changes.
 */

/** One tab of the "one SDK" section. */
export interface SdkSample {
  id: string;
  label: string;
  title: string;
  text?: string;
  chips?: readonly string[];
  code: string;
}

export const sdkSamples = [
  {
    id: 'data',
    label: 'Database',
    title: 'Query tables, under RLS',
    text: 'Select, insert, update and upsert, with filters, relations and counting. Generated zod schemas type every row.',
    code: `await baseveo.auth.signInWithPassword({ email, password });

// only the rows the policies let Alice read
const { data, error } = await baseveo
  .from('todos', todosRow)
  .select();

await baseveo.from('todos').insert({ title: 'milk' });`,
  },
  {
    id: 'auth',
    label: 'Auth',
    title: 'Every way to sign in',
    chips: [
      'Email and password',
      'Magic links',
      'One-time codes',
      'Google',
      'GitHub',
      'Apple',
      'Microsoft',
      'OpenID Connect',
      'TOTP second factor',
      'Anonymous',
    ],
    code: `await baseveo.auth.signInWithOtp({ email });

await baseveo.auth.signInWithPassword({ email, password });

baseveo.auth.onAuthStateChange((event, session) => {
  // SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED…
});`,
  },
  {
    id: 'realtime',
    label: 'Realtime',
    title: 'Changes as they happen',
    text: 'One WebSocket for all subscriptions. Each subscriber only receives the rows its policies let it read, and is told when it missed changes.',
    code: `const subscription = baseveo.realtime.subscribe(
  { table: 'todos', event: 'INSERT' },
  {
    onChange: (change) => render(change.record),
    onStatus: (status) => {
      if (status.status === 'missed') reload();
    },
  },
);`,
  },
  {
    id: 'storage',
    label: 'Storage',
    title: 'Files next to your data',
    text: 'Upload, download, move and share files with signed URLs. Buckets have their own size and type limits.',
    code: `const photos = baseveo.storage.from('photos');

await photos.upload('alice/cat.jpg', file);

// a link that expires in one hour
const { data: url } = await photos
  .createSignedUrl('alice/cat.jpg', 3600);`,
  },
] as const satisfies readonly SdkSample[];

/** The detailed error sample; the code and reason come from the README of baseveo-rest. */
export const errorSample = `// a typo in a column name
const { error } = await baseveo
  .from('todos')
  .select('titel');

error.code               // 'invalid_query'
error.details.reason     // 'unknown_column'
error.details.suggestion // 'title'
error.requestId          // in the gateway logs`;
