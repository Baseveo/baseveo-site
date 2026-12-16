---
title: "File metadata"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
---

A file is described by `{"bucket", "name", "size", "content_type", "cache_control", "user_metadata", "created_at", "updated_at"}`.

A file name is a path such as `alice/photo.png`: at most 1024 bytes, with no empty, `.` or `..` segment, and no control characters. A bucket ID is 1 to 63 characters among `a-z`, `0-9`, `-` and `_`.

Downloads carry `X-Content-Type-Options: nosniff` and `Content-Security-Policy: sandbox`, so an uploaded HTML or SVG file cannot run a script on the API's origin. Their `ETag` changes with each upload. `?download` adds `Content-Disposition: attachment`, with the given name (`?download=invoice.pdf`) or the last segment of the path.

Public files are served with the `Cache-Control` given at upload, `max-age=3600` by default: a replaced file can stay cached that long. Other downloads, signed ones included, carry `private, no-cache`.

The `X-Metadata` header of an upload attaches a JSON object to the file, 4 KiB at most (`invalid_metadata`, `metadata_too_large`). Non-ASCII characters are written in it as `\uXXXX`. The object is returned in `user_metadata`, and policies read it in the column of the same name.
