---
title: "Email links and OAuth"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/server-rendering/README.md"
prev: false
next: false
tableOfContents: false
---

### Email links

Set `SITE_URL` to the page that receives the links: it gets `type` and `token` in its address. That page shows a button, and only the `POST` of that button uses the token. Mail scanners open links, and would use it up.

```ts
const { data, error } = await baseveo.auth.verifyOtp({ type, token });
```

It signs the visitor in, on the browser that pressed the button. After a `recovery` link, ask for the new password and call `baseveo.auth.updateUser({ password })`: every other session of that user ends.

### OAuth

```ts
// In a POST: redirect the browser to data.url
const { data, error } = await baseveo.auth.signInWithOAuth({
  provider: 'github',
  redirectTo: 'https://app.example.com/auth/callback',
  returnTo: '/account',
});
```

```ts
// In GET /auth/callback: redirect to data.returnTo
const { data, error } = await baseveo.auth.finishOAuth(new URL(request.url).searchParams);
```

`redirectTo` must have the origin of `SITE_URL` or of `ADDITIONAL_REDIRECT_URLS`. The sign-in must finish in the browser that started it, within 10 minutes.
