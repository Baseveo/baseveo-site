---
title: "Google sign-in"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

Leave the Google settings empty to keep the provider off. To enable it in Compose, set `PUBLIC_URL` to the gateway origin, for example `https://api.example.com`, and `SITE_URL` to your application URL. Register `https://api.example.com/auth/v1/callback` with your own host at Google. Set `OAUTH_GOOGLE_CLIENT_ID` and `OAUTH_GOOGLE_CLIENT_SECRET` in the server's private `compose/.env`. Recreate auth and check the providers in `GET /auth/v1/settings` with the public project key.
