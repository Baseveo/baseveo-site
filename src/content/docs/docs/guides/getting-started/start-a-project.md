---
title: "Start a project"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/getting-started/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Create the project","language":"bash","code":"cd my-app\nbaseveo init      # creates baseveo/: config.yaml, .env (generated secrets), migrations/, seed.sql\nbaseveo start     # runs the project's stack and prints its URL and keys"}]
---

Replace `my-app` with the directory of your application, initialize the project and start the local stack.

The API answers on `http://localhost:54400`. `baseveo status` prints the URL and the `anon` and `service_role` keys again. Commit `baseveo/config.yaml` and `baseveo/migrations/`; `baseveo/.env` holds secrets and is ignored by git.
