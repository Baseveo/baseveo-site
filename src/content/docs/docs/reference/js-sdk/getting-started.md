---
title: "Create a client"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Install the package and connect to your project with its URL and anon key."
tableOfContents: false
toolPage: {"examples":[{"language":"bash","code":"npm install @baseveo/baseveo-js"},{"language":"ts","code":"import { createClient } from '@baseveo/baseveo-js';\n\nconst baseveo = createClient({\n  url: 'http://localhost:8000',\n  apiKey: '<anon key>',\n  storage: localStorage, // optional: keeps the session between page loads\n});"}]}
---

The anon key can ship in an app. The `service_role` key bypasses RLS: server side only.
