---
title: "Run it"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/astro/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
npm run dev
```

Open `http://localhost:4321`, sign up as Alice and add a todo. Reload the page: Alice is still signed in. In a private window, sign up as Bob: the list is empty. Then try the production build:

```bash
npm run build
npm run preview
```

`dist` holds static files: any web server can publish them. The two variables are read during the build, so build again when they change.

- On the server, add the address of the application to [`CORS_ALLOWED_ORIGINS`](/docs/self-hosting/production/browsers/). If it asks new users to confirm their address, set `SITE_URL` to the page that shows this application: the link of the email opens it.
- Any script of the page can read `localStorage`. Load only scripts that you trust, or keep the session in a protected cookie with [server rendering](/docs/guides/server-rendering/).
- Another open tab keeps its list after a sign-out. It notices at its first request once the access token, valid for 15 minutes, must be renewed.
- Never read private rows between the `---` lines: a page generated during the build is the same file for every visitor.

Continue with the [JavaScript SDK](/docs/reference/js-sdk/): OAuth, password reset, files and realtime.
