---
title: "Manage users"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Manage accounts from a trusted server."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const admin = createClient({ url, apiKey: serviceRoleKey }).auth.admin;\nawait admin.listUsers({ page: 1, perPage: 50, email: 'example.com' }); // { users, total }, or { anonymous: true }\nawait admin.createUser({ email, password });\nawait admin.getUserById(id);\nawait admin.updateUserById(id, { appMetadata: { plan: 'pro' }, banDuration: '24h' });\nawait admin.deleteUser(id, { soft: true }); // keeps the row, frees the address\nawait admin.generateLink({ type: 'recovery', email }); // { action_link, email_otp, … }, without an email\nawait admin.inviteUserByEmail(email, { data: { team: 'ops' } });\nawait admin.deleteFactor({ userId: id, factorId }); // for a user who lost their phone"}]}
---

On a server only, with the `service_role` key: other roles receive `forbidden`. These calls go out with the API key, even if a user is signed in on this client.

`updateUserById` accepts `email` (applied and confirmed immediately), `password` and `banDuration` (which close all sessions; `none` lifts the ban), `emailConfirm`, `userMetadata` and `appMetadata`. A banned user receives `user_banned` on sign-in. `generateLink` requires `SITE_URL` on the server side and takes `type` `signup` (with `password`), `invite`, `magiclink`, `recovery` or `email_change` (with `newEmail`).
