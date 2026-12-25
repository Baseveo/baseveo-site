---
title: "Second factor"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/server-rendering/README.md"
prev: false
next: false
tableOfContents: false
---

```ts
const { data: level } = await baseveo.auth.mfa.getAuthenticatorAssuranceLevel();
if (level && level.currentLevel !== level.nextLevel) {
  // Show a form for the code. In its POST:
  await baseveo.auth.mfa.challengeAndVerify({ factorId, code });
}
```

A right code replaces the cookie. Protect the rows as well, with a [policy](/docs/reference/auth/metadata-in-policies/) that requires `aal2`: a hidden page does not protect the data behind it.
