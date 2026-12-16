---
title: "Admin permissions"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

The `/admin` and `/invite` routes serve Studio and server code. They only accept the `service_role` role, read from the `X-Baseveo-Role` header set by the gateway: 401 `missing_identity` without this header, 403 `forbidden` for `anon` or a signed-in user. The list goes from newest to oldest; `email` filters on part of the address, case-insensitively; `anonymous=true` keeps only anonymous users, `false` only the others; `per_page` is at most 1000. Creating a user applies the same rules as sign-up. Deleting a user deletes their sessions: their refresh tokens stop working, but their access tokens stay valid until they expire.

Access tokens are checked by signature alone, without a database lookup, so signing out, banning a user or deleting them ends their sessions but not the access tokens already issued: those stay valid until they expire, 15 minutes by default (`ACCESS_TOKEN_LIFETIME`). Shorten that lifetime when a ban or sign-out must take effect sooner.

## PUT /admin/users/{id}

`PUT /admin/users/{id}` only changes the fields sent:

- `email` applies immediately and counts as confirmed; it converts an anonymous user, for whom a `password` alone is refused (422 `anonymous_user`);
- `email_confirm: true` confirms the address;
- `user_metadata` and `app_metadata` are merged like `data` (see [Profile](../profile/)); `app_metadata`'s `provider` and `providers` are maintained by the service and refused (`reserved_metadata_key`);
- `ban_duration` is a duration (`24h`, `30m`) or `none` to lift the ban.

A new password or a ban closes all sessions. While the ban lasts, sign-in answers 403 `user_banned`, but only after a valid password, link or code: without them, the response stays that of an ordinary failure.

## DELETE /admin/users/{id}?soft=true

`DELETE /admin/users/{id}?soft=true` keeps the row, for tables that reference it without `ON DELETE`. It sets `deleted_at`, replaces the address with `<id>@deleted.invalid` (which frees the address), erases the password, metadata, OAuth identities and second factors, and closes the sessions. Such a user no longer appears in the list, and their still valid access tokens get `user_not_found` on `GET /user`. Without `soft`, deletion is permanent, including for an account that was already soft-deleted.

## POST /admin/generate_link

`POST /admin/generate_link` creates a link's token without sending it: the application's server sends it by its own means. `type` is:

- `signup` (creates the user with `password`, unconfirmed);
- `invite` (creates the user without a password);
- `magiclink` or `recovery` (the user must exist, otherwise 404 `user_not_found`);
- `email_change` (with `new_email`): the link changes the address alone, even with secure email change, since the administrator stands in for the current address.

It requires `SITE_URL` (otherwise 503 `links_disabled`), not SMTP, and does not limit the number of links.

## POST /invite

`POST /invite` creates a user without a password and sends them an invitation link. The link confirms the address and opens a session, and the user then chooses a password through `PUT /user`: the link counts as the fresh proof that a password needs (see [Profile](../profile/)), for 5 minutes. An address already registered answers 409 `email_taken`.
