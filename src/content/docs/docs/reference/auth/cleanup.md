---
title: "Cleanup"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

The service deletes the rows it no longer needs at startup, then every hour:

- refresh tokens, email links and codes, OAuth states and codes, and second factor challenges that expired or were used more than 24 hours ago. Until then, a late request still gets its precise reason (`link_used`, `link_expired`, `refresh_token_reused`, `refresh_token_expired`); after, it gets `unknown_link` or `unknown_refresh_token`;
- what became of each email, 24 hours after it was sent or given up, or after its link expired;
- sessions revoked more than 24 hours ago, and sessions whose refresh tokens have all been deleted. Those of server-rendered applications have no refresh token: they are deleted 24 hours after their end, `SSR_SESSION_LIFETIME`;
- accounts that never confirmed their address nor signed in, only when `UNCONFIRMED_USER_RETENTION` is set (for example `168h`, 7 days): created more than that long ago and without a link still valid, so that an address used for a sign-up its owner never confirmed, or for an invitation never accepted, becomes free again. By default the service keeps them, since deleting accounts is the operator's choice; `GET /admin/users` lists them. Anonymous and soft-deleted users stay. An account that a table of the application references without `ON DELETE CASCADE` is kept, with a warning in the logs.

Each run logs how many rows it deleted. A failed run is logged and tried again an hour later.
