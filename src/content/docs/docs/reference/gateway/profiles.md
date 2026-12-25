---
title: "Profiles"
editUrl: "https://github.com/Baseveo/baseveo-gateway/edit/main/README.md"
prev: false
next: false
---

`BASEVEO_PROFILE` says which services run behind the gateway. Compose (`baseveo-infra`) and `baseveo start` use the same names:

| Profile | Services behind the gateway |
| --- | --- |
| `auth` | auth |
| `api` | auth, rest |
| `backend` | auth, rest, realtime, storage |
| `full` (default) | auth, rest, realtime, storage, meta |

- **A service left out** answers 404 `service_disabled` on its whole prefix. Nothing is sent to it, and its secret and its URL are not read: they can stay in the environment from a larger profile.
- **A service of the profile** needs its secret: the gateway refuses to start when it is missing, too short or shared, and never drops a service by itself.
- **Edge functions** belong to no profile: `FUNCTIONS_SERVICE_SECRET` turns them on in any of them. Without it, `/functions/v1` answers 404 `service_disabled`.
- **Any other name**, in capitals for example, stops the gateway at start-up.
