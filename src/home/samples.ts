import { links } from './launch';

export const sdkSamples = [
  {
    label: 'Database',
    icon: 'database',
    title: 'Postgres + REST',
    href: links.rest,
    code: `const { data, error } = await baseveo
  .from('tasks')
  .select();`,
  },
  {
    label: 'Auth',
    icon: 'fingerprint',
    title: 'Sign in your way',
    href: links.auth,
    code: `await baseveo.auth.signInWithOtp({ email });

baseveo.auth.onAuthStateChange(
  (event, session) => updateUI(session)
);`,
  },
  {
    label: 'Realtime',
    icon: 'radio',
    title: 'Listen for changes',
    href: links.realtime,
    code: `baseveo.realtime.subscribe(
  { table: 'tasks', event: 'INSERT' },
  { onChange: change => render(change.record) }
);`,
  },
  {
    label: 'Storage',
    icon: 'folder-open',
    title: 'Files with access rules',
    href: links.storage,
    code: `const photos = baseveo.storage.from('photos');

await photos.upload('alice/cat.jpg', file);
const { data } = await photos
  .createSignedUrl('alice/cat.jpg', 3600);`,
  },
  {
    label: 'SSR',
    icon: 'server',
    title: 'Server-side sessions',
    href: '/docs/guides/server-rendering/',
    code: 'npm install @baseveo/ssr @baseveo/baseveo-js zod',
  },
] as const;
