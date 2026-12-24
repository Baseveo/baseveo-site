---
title: "Auth only"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/auth-only/README.md"
prev: false
next: false
tableOfContents: false
description: "Run sign-in alone in front of your own backend, then add the other services on the same data."
guideSteps: [{"title":"Choose the services","slug":"choose-the-services","anchors":[]},{"title":"Install","slug":"install","anchors":[]},{"title":"Check the installation","slug":"check-the-installation","anchors":[]},{"title":"Check users in your backend","slug":"check-users-in-your-backend","anchors":[]},{"title":"Backups","slug":"backups","anchors":[]},{"title":"Add services","slug":"add-services","anchors":[]}]
---

This guide installs sign-in without the rest of the platform: Postgres, the gateway and auth, on one server. It suits an application that already has its own backend and database. Accounts, sessions, second factors and emails work as in the whole stack, and you can add the other services later on the same data.

It follows the [Production install](/docs/self-hosting/production/) guide and only describes what changes. It needs a release newer than v0.11.1: earlier ones have no profiles.
