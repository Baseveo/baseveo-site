---
title: "baseveo db reset"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
toolPage: {"syntax":"baseveo db reset [--yes] [--profile name] [--source folder]","examples":[{"language":"bash","code":"baseveo db reset"}]}
---

Deletes rows, users and files, restarts the stack, with the profile of the last `start` by default, and applies all migrations, then `baseveo/seed.sql`

`--workdir folder` chooses the project root, the current folder by default.
