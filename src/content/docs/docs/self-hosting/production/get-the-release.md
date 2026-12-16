---
title: "Get the release"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Check out the release","language":"bash","code":"set -e\nread -r -p \"Baseveo release tag: \" version\ngit clone --branch \"$version\" --single-branch https://github.com/Baseveo/baseveo-infra.git || exit 1\ncd baseveo-infra || exit 1"},{"title":"Set up this shell","language":"bash","code":"export COMPOSE_FILE=compose/docker-compose.yml:compose/docker-compose.production.yml:compose/docker-compose.release.yml\nBASEVEO_VERSION=$(git describe --tags --exact-match --match 'v[0-9]*' HEAD) || exit 1\nexport BASEVEO_VERSION\necho \"$BASEVEO_VERSION\""}]
---

Use the Infra tag named in the [CLI release](https://github.com/Baseveo/baseveo-cli/releases) or in your private pilot instructions. You need Git and permission to read the release and its images. For private images, sign in to GHCR with your own package read access first. Run the following in Bash. Enter an actual version, including the leading `v`.

All server commands run from this directory. The production overlay supplies Caddy and the release overlay selects the published application images, including Studio. PostgreSQL builds from this checkout. Repeat these exports in every new shell, including for backup and recovery. Confirm the selected tag matches the release you chose.
