---
title: "Run the released images on a server"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Run released images","language":"bash","code":"BASEVEO_VERSION=$(git describe --tags --exact-match --match 'v[0-9]*' HEAD) || exit 1\nexport BASEVEO_VERSION\nexport COMPOSE_FILE=compose/docker-compose.yml:compose/docker-compose.production.yml:compose/docker-compose.release.yml\ndocker compose config --quiet\ndocker compose pull gateway auth rest realtime storage meta studio caddy\ndocker compose build postgres\ndocker compose up -d --no-build"}]
---

From an Infra checkout at the exact release tag, with `compose/.env` set as in the production guide, use the same Compose files for install, upgrades, backup and restore. Run these exports again in each shell. Example for Linux with Git and Docker Compose 2.24.4 or newer:

The last file replaces the seven application builds with images of the selected version. Only the PostgreSQL build context comes from this checkout. No sibling repositories are needed. While images are private, use an account with package read access. Verify the image digests against the release manifest. Check the overlays offline with `bash compose/check-release.sh` (Python 3 and Docker Compose), and the Caddy routes with `bash compose/check-caddy.sh` (Docker and jq).
