---
title: "Create a client"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Install the package and connect to your project with its URL and anon key."
tableOfContents: false
toolPage: {"examples":[{"language":"bash","code":"git clone https://github.com/Baseveo/baseveo-js.git && cd baseveo-js\npnpm install && pnpm build && pnpm pack\ncd ../my-app && npm install ../baseveo-js/baseveo-baseveo-js-*.tgz"},{"language":"ts","code":"import { createClient } from '@baseveo/baseveo-js';\n\nconst baseveo = createClient({\n  url: 'http://localhost:8000',\n  apiKey: '<anon key>',\n  storage: localStorage, // optional: keeps the session between page loads\n});"}]}
---

The package is not on npm yet. During the public alpha, build it from this repository and install the archive in your app:

Once it is published, `npm install @baseveo/baseveo-js` is enough.

The anon key can ship in an app. The `service_role` key bypasses RLS: server side only.
