---
title: "Metadata in policies"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

`user_metadata`, which the user writes, and `app_metadata`, which only `service_role` writes, are also claims of the access token. A change only shows up there when the session is refreshed. `app_metadata` contains `provider` (first sign-in method: `email`, `google`, `github`, `apple`, `microsoft`, the name of an OpenID Connect provider) and `providers` (all those used), maintained by the service. RLS policies read both through `baseveo.user_metadata()` and `baseveo.app_metadata()`. Only `app_metadata` is suitable for access decisions. They also read all claims through `baseveo.jwt()`, the session's level through `baseveo.aal()` and anonymity through `baseveo.is_anonymous()`: `USING (baseveo.aal() = 'aal2')` requires a second factor.

An access token never exceeds 7,936 bytes, so that the `Authorization` line fits in nginx's default 8 KB header buffer: the hybrid signature alone takes about 4.5 KB, which is why `user_metadata` is capped at 1 KiB and `app_metadata` at 512 bytes. A unit test builds the largest possible token and fails past the budget. Larger data belongs in a table of its own, read under RLS. Metadata stored above these caps before they existed is kept and returned, but the next write to that object must bring it under its cap.
