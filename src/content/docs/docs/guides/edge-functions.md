---
title: "Edge functions"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
description: "Run your TypeScript on your server: webhooks, secrets, schedules and calls after a change of your rows."
guideSteps: [{"title":"Write a function","slug":"write-a-function","anchors":[]},{"title":"Keep users apart","slug":"keep-users-apart","anchors":[]},{"title":"Read and write rows","slug":"read-and-write-rows","anchors":[]},{"title":"Keep a secret","slug":"keep-a-secret","anchors":[]},{"title":"Receive a webhook","slug":"receive-a-webhook","anchors":[]},{"title":"Work after the answer","slug":"work-after-the-answer","anchors":[]},{"title":"Run on a schedule or a change","slug":"run-on-a-schedule-or-a-change","anchors":[]},{"title":"Stream an answer","slug":"stream-an-answer","anchors":[]},{"title":"Go live","slug":"go-live","anchors":[]},{"title":"Deploy from Git","slug":"deploy-from-git","anchors":[]},{"title":"Look and go back","slug":"look-and-go-back","anchors":[]},{"title":"Watch","slug":"watch","anchors":["follow-one-call","collect-the-metrics","alerts"]},{"title":"Operate","slug":"operate","anchors":[]},{"title":"Settings and limits","slug":"settings-and-limits","anchors":[]},{"title":"When something fails","slug":"when-something-fails","anchors":[]},{"title":"Come from Supabase or Appwrite","slug":"come-from-supabase-or-appwrite","anchors":[]}]
---

An edge function is TypeScript that runs on your Baseveo server, for what a browser must not do: receive a payment webhook, send an email, call an API with a secret. Each one runs in its own sandbox, on your machine as on your server.

You need Baseveo v0.14.0 or later, a [local project](/docs/guides/getting-started/), and Docker 28.4 or later. The guide uses the `todos` table of that project.
