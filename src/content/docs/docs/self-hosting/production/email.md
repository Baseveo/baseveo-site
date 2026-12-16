---
title: "Email"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"compose/.env","language":"bash","code":"SITE_URL=https://app.example.com\nSMTP_HOST=smtp.example.com\nSMTP_PORT=587\nSMTP_USERNAME=...\nSMTP_PASSWORD=...\nSMTP_SENDER='Example <no-reply@example.com>'"}]
---

Set the mail delivery options in `compose/.env`. Replace the example addresses and credentials with your own.

`SITE_URL` is the page of your application that the links in emails open (confirmation, password reset, sign-in link); `ADDITIONAL_REDIRECT_URLS` lists other origins they may open, comma separated. Port 587 uses STARTTLS, 465 TLS from the start; credentials are only sent over an encrypted connection.

Set up email before going live. With SMTP configured, sign-up requires a confirmed address, and it answers the same way whether or not an account already exists. Without it, no confirmation or reset email goes out and sign-up tells anyone whether an address has an account. Set up SPF and DKIM for the sender's domain with your email provider, so that the emails are not marked as spam.
