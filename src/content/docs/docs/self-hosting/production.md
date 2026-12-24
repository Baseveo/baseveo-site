---
title: "Production install"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
description: "Configure a Linux server, secure Studio and check the deployment."
guideSteps: [{"title":"What you need","slug":"what-you-need","anchors":[]},{"title":"Get the release","slug":"get-the-release","anchors":[]},{"title":"Secrets","slug":"secrets","anchors":["rotate-the-mfa-key"]},{"title":"Domain and HTTPS","slug":"domain-and-https","anchors":["client-addresses-and-the-rate-limit"]},{"title":"Email","slug":"email","anchors":[]},{"title":"Browsers","slug":"browsers","anchors":[]},{"title":"Studio and its password","slug":"studio-and-its-password","anchors":["allowed-addresses"]},{"title":"Studio through an SSH tunnel","slug":"studio-through-an-ssh-tunnel","anchors":[]},{"title":"Start","slug":"start","anchors":[]},{"title":"Data on disk","slug":"data-on-disk","anchors":[]},{"title":"Monitoring","slug":"monitoring","anchors":[]},{"title":"Health probes","slug":"health-probes","anchors":[]},{"title":"A read through the API","slug":"a-read-through-the-api","anchors":[]},{"title":"Backups","slug":"backups","anchors":[]},{"title":"Disk","slug":"disk","anchors":[]},{"title":"Certificates","slug":"certificates","anchors":[]},{"title":"When something fails","slug":"when-something-fails","anchors":[]},{"title":"What to do with each alert","slug":"what-to-do-with-each-alert","anchors":[]},{"title":"Before going live","slug":"before-going-live","anchors":[]}]
---

This guide runs the whole stack on one Linux server with Docker Compose, the same stack as [Docker Compose](/docs/self-hosting/docker-compose/), plus Caddy in front of it for HTTPS. Any provider works: a virtual server, a dedicated one, or a machine of your own.

To run only sign-in in front of your own backend, see [Auth only](/docs/self-hosting/auth-only/).

Each service runs as one instance, on one server: there is no failover. Plan for short interruptions during upgrades, and keep [backups](/docs/self-hosting/backup/).
