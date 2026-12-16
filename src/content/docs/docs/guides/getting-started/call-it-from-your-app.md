---
title: "Call it from your app"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/getting-started/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Install dependencies","language":"bash","code":"npm install @baseveo/baseveo-js zod"},{"title":"Query your table","language":"ts","code":"import { createClient } from '@baseveo/baseveo-js';\nimport { todosRow } from './database';\n\nconst baseveo = createClient({ url: 'http://localhost:54400', apiKey: '<anon key>' });\n\nconst signup = await baseveo.auth.signUp({ email: 'alice@example.com', password: 'correct horse battery' });\nif (signup.error) throw signup.error;\nif (!signup.data) throw new Error('Confirm your email and sign in first.');\nconst inserted = await baseveo.from('todos').insert({ title: 'milk' });\nif (inserted.error) throw inserted.error;\nconst { data, error } = await baseveo.from('todos', todosRow).select(); // only Alice's rows\nif (error) throw error;"}]
---

From the root of your TypeScript application, install the SDK and the Zod dependency imported by the generated types. For a private preview, verify the supplied SDK tarball against the pilot checksum and use `npm install ./baseveo-sdk.tgz zod` with its actual local filename instead of the public command.

This example assumes the local default, without mandatory email confirmation. On a server with confirmation enabled, confirm the email and sign in before inserting a row.

The `anon` key can ship in your app. The `service_role` key bypasses RLS: keep it on your servers.
