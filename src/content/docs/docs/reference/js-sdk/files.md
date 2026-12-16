---
title: "Work with files"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Upload, read and organize files in a bucket."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const photos = baseveo.storage.from('photos');\n\nawait photos.upload('alice/cat.jpg', file); // Blob, File, ArrayBuffer, Uint8Array or text\nawait photos.upload('alice/cat.jpg', file, {\n  upsert: true, // replaces the existing file\n  cacheControl: 'max-age=86400', // served as is by the public URL\n  metadata: { author: 'Alice' }, // JSON object, 4 KiB at most\n});\nconst { data: blob } = await photos.download('alice/cat.jpg');\nconst { data: info } = await photos.info('alice/cat.jpg'); // size, type, metadata\nconst { data: files } = await photos.list({ prefix: 'alice/', limit: 50 });\nawait photos.move('alice/cat.jpg', 'alice/kitty.jpg'); // { destinationBucket } to change buckets\nawait photos.copy('alice/kitty.jpg', 'alice/copy.jpg'); // the copy has its own content\nawait photos.remove('alice/kitty.jpg');\nawait photos.remove(['alice/copy.jpg', 'alice/other.jpg']); // up to 1000\n\nconst { data: url } = baseveo.storage.from('logos').getPublicUrl('logo.svg'); // public bucket, no key"}]}
---

The type sent is the `Blob`'s, `text/plain` for text, binary otherwise; `contentType` overrides it. A path with an empty, `.` or `..` segment is refused before anything is sent (`invalid_input`). `download` on `getPublicUrl` and `createSignedUrl` makes the browser save the file, under the given name if there is one.
