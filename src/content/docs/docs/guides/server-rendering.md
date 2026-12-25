---
title: "Server rendering"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/server-rendering/README.md"
prev: false
next: false
tableOfContents: false
description: "How protected sessions work, the rules that keep them safe, and how to go live."
guideSteps: [{"title":"How sessions work","slug":"how-sessions-work","anchors":[]},{"title":"Set up the server","slug":"set-up-the-server","anchors":["on-your-machine"]},{"title":"Rules to follow","slug":"rules-to-follow","anchors":[]},{"title":"Email links and OAuth","slug":"email-links-and-oauth","anchors":["email-links","oauth"]},{"title":"Second factor","slug":"second-factor","anchors":[]},{"title":"Realtime","slug":"realtime","anchors":[]},{"title":"Go live","slug":"go-live","anchors":[]},{"title":"When something fails","slug":"when-something-fails","anchors":[]}]
---

An application that renders pages on its own server keeps its users signed in with `@baseveo/ssr`. This page holds for every framework: how sessions work, the rules that keep them safe, and what to check before going live.

Start with the guide of your framework: [Next.js](/docs/guides/nextjs/), [Nuxt](/docs/guides/nuxt/), [SvelteKit](/docs/guides/sveltekit/) or [TanStack Start](/docs/guides/tanstack-start/). They need Baseveo v0.13.0 or later. The [reference of the sessions](/docs/reference/auth/server-rendered-sessions/) has the details. An application that runs only in the browser uses the [JavaScript SDK](/docs/reference/js-sdk/) alone: see [React](/docs/guides/react/), [Vue](/docs/guides/vue/), [Angular](/docs/guides/angular/), [Astro](/docs/guides/astro/), [SolidJS](/docs/guides/solidjs/) or [JavaScript](/docs/guides/javascript/).
