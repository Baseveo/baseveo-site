---
title: "Check users in your backend"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/auth-only/README.md"
prev: false
next: false
tableOfContents: false
---

Your application sends its access token to your backend in the `Authorization` header. The backend has two ways to check it:

- **Ask auth**, from any language: `GET /auth/v1/user` with the token answers 200 and the user, or 401. It is one request per check, and it sees a deleted account at once.
- **Check the signature** in Go, without a request, with the `accesstoken` package of [`baseveo-go`](https://github.com/Baseveo/baseveo-go) and the keys of `JWT_PUBLIC_KEYS`. A token stays valid until it expires, 15 minutes by default.

```bash
curl -s https://api.example.com/auth/v1/user -H "apikey: $ANON_KEY" -H "Authorization: Bearer $ACCESS_TOKEN"
```

Access tokens are signed with ML-DSA-65 and Ed25519 together, which common JWT libraries do not support: use one of these two ways. See [Sessions and users](/docs/reference/auth/sessions/).
