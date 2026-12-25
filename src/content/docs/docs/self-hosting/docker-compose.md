---
title: "Docker Compose"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Run the stack from source or use released images. Configure Postgres and service access."
guideSteps: [{"title":"Prerequisites","slug":"prerequisites","anchors":[]},{"title":"Container logs","slug":"container-logs","anchors":[]},{"title":"Running the stack","slug":"running-the-stack","anchors":[]},{"title":"Profiles","slug":"profiles","anchors":[]},{"title":"Readiness, start and stop","slug":"readiness-start-and-stop","anchors":[]},{"title":"Run the released images on a server","slug":"run-the-released-images-on-a-server","anchors":[]},{"title":"Production from source","slug":"production-from-source","anchors":[]},{"title":"Migrations over SSH","slug":"migrations-over-ssh","anchors":[]},{"title":"Google sign-in","slug":"google-sign-in","anchors":[]},{"title":"Server-rendered applications","slug":"server-rendered-applications","anchors":[]},{"title":"Edge functions","slug":"edge-functions","anchors":[]},{"title":"Postgres users","slug":"postgres-users","anchors":["internal-objects","upgrading-an-existing-volume"]},{"title":"Postgres extensions","slug":"postgres-extensions","anchors":[]},{"title":"Trying it out","slug":"trying-it-out","anchors":[]},{"title":"Stopping","slug":"stopping","anchors":[]},{"title":"Backup and restore","slug":"backup-and-restore","anchors":["isolated-recovery-tests"]},{"title":"Checking the configuration","slug":"checking-the-configuration","anchors":[]}]
---

Baseveo deployment: Docker Compose for simple self-hosting and for developing the services themselves. To develop an application, `baseveo start` (`baseveo-cli`) runs one stack per project without cloning the services.
