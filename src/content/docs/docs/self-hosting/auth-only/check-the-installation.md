---
title: "Check the installation"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/auth-only/README.md"
prev: false
next: false
tableOfContents: false
---

Create an account, from any machine, with your anon key and an address you can read:

```bash
curl -s https://api.example.com/auth/v1/signup -H "apikey: $ANON_KEY" -d '{"email":"you@example.com","password":"correct horse battery"}'
```

Open the link of the confirmation email, then sign in:

```bash
curl -s 'https://api.example.com/auth/v1/token?grant_type=password' -H "apikey: $ANON_KEY" -d '{"email":"you@example.com","password":"correct horse battery"}'
```

The answer holds an `access_token` and a `refresh_token`. The services left out say so:

```bash
curl -s https://api.example.com/rest/v1/todos -H "apikey: $ANON_KEY"
```

```json
{"error":"service_disabled","message":"the service behind /rest/v1 is not enabled here","expected":["/auth/v1"]}
```

This is a 404. Studio has no address either: Caddy only serves `BASEVEO_DOMAIN`, so no dashboard is exposed.
