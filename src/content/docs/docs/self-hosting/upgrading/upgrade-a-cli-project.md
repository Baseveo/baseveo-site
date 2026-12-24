---
title: "Upgrade a CLI project"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/upgrading/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Restart with the new CLI","language":"bash","code":"baseveo stop\ncurl -fsSL https://baseveo.com/install.sh | sh\nbaseveo start   # pulls the images of the new version; migrations run at startup"}]
---

On a development machine, the CLI runs the images of its own version. Read the release notes, stop the stack, install the new CLI and start the stack again. Install it the way you did the first time: with the script below, or in a project that has it from npm, with `npm install --save-dev @baseveo/cli@latest` and `npx baseveo`.
