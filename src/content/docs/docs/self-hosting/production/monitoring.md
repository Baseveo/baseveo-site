---
title: "Monitoring"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

Baseveo does not ship a monitoring service. It gives you what an external one needs: a health probe per service, the containers' status and their logs. Use an uptime checker, any service outside your server that calls a URL every minute or so and alerts you when the answer changes: one on the server itself goes down with it.
