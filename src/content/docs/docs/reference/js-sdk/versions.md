---
title: "Versions"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

The SDK has its own version number, separate from Baseveo's. SDK 1.x works with Baseveo 1.x: it only calls `/v1` routes, which stay compatible within a major version of Baseveo. A method that uses a feature added in a later Baseveo minor version says which version it needs. Each [release](https://github.com/Baseveo/baseveo-js/releases) names the Baseveo version its integration suite passed against.

Each package will be published from a tag by GitHub Actions, with [npm provenance](https://docs.npmjs.com/generating-provenance-statements): `npm audit signatures` checks that it was built from this repository. Pre-releases (`1.1.0-rc.1`) go to the `next` dist-tag; `npm install` keeps taking `latest`.
