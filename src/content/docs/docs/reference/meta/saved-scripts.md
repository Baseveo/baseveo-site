---
title: "Saved scripts"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
---

The scripts saved in Studio's SQL editor live in the project's own database: they follow it from one browser to another, and into a full backup of the database.

| Method | Body | Answer |
| --- | --- | --- |
| `GET /studio/folders` | | `{"folders": [...]}`, every folder by name; `parent_id` gives the tree |
| `POST /studio/folders` | `name`, `parent_id` | 201, the folder |
| `PATCH /studio/folders/{id}` | `name`, `parent_id` | 200, the folder |
| `DELETE /studio/folders/{id}` | | 204; only an empty folder can be deleted |
| `GET /studio/scripts` | | `{"scripts": [...]}` by name, without their `content`; `?folder_id=<id>` and `?favorite=true` or `false` filter them |
| `GET /studio/scripts/{id}` | | 200, the script with its `content` |
| `POST /studio/scripts` | `name`, `folder_id`, `content`, `favorite` | 201, the script |
| `PATCH /studio/scripts/{id}` | `name`, `folder_id`, `content`, `favorite` | 200, the script |
| `DELETE /studio/scripts/{id}` | | 204 |

```json
{"id": "0b9f…", "folder_id": null, "name": "Sales by day", "favorite": true, "kind": "sql", "created_by": null, "created_at": "2026-12-25T10:00:00Z", "updated_at": "2026-12-25T10:00:00Z", "content": "SELECT …"}
```

- `POST` only needs a `name`. `PATCH` changes the fields given and leaves the others; `"parent_id": null` or `"folder_id": null` moves to the top.
- A folder's name is unique beside its siblings. Two scripts can have the same name.
- A name holds 1 to 255 characters, a script 1 MiB, a project 10,000 scripts. The body has its own limit on these routes, 2 MiB, since a script grows once escaped in JSON.
- `kind` is always `sql`: `logs` is reserved. `created_by` is `null` in a self-hosted project, which has a single dashboard account.

| `error` | Status | `reason` |
| --- | --- | --- |
| `invalid_input` | 400 | `empty_name`, `name_too_long`, `content_too_large`, `invalid_character` (U+0000, which Postgres cannot store), `folder_cycle` (a folder moved into itself or into one it holds), `empty_update` (nothing to change), `invalid_boolean`, `invalid_field_type`, `unknown_field`, `invalid_json`; 413 with `body_too_large` |
| `not_found` | 404 | `unknown_folder`, `unknown_script`; `parameter` is `id`, or `parent_id` or `folder_id` for the folder to put something in |
| `conflict` | 409 | `name_taken`, `folder_not_empty` |
| `limit_reached` | 422 | |

**The `baseveo_studio` schema is internal.** At start, the service creates it and applies its migrations, under the lock that every Baseveo service shares. `anon`, `authenticated` and `service_role` have no privilege on it, so rest cannot reach it, and its tables can change from one version to the next: go through these routes. `baseveo db dump` leaves it out.
