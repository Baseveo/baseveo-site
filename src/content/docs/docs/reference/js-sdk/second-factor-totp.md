---
title: "Second factor and recovery"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Enroll a device, verify a code and prepare recovery codes."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const { data: enrolment } = await baseveo.auth.mfa.enroll({\n  friendlyName: 'Phone',\n  issuer: 'My app',\n});\n// enrolment.totp.qr_code: SVG image to put in an <img>; secret and uri shown only once\nawait baseveo.auth.mfa.challengeAndVerify({ factorId: enrolment.id, code }); // session raised to aal2\nconst { data: level } = await baseveo.auth.mfa.getAuthenticatorAssuranceLevel();\nif (level.currentLevel === 'aal1' && level.nextLevel === 'aal2') {\n  // the user has a verified factor: ask them for a code\n}\nawait baseveo.auth.mfa.listFactors(); // { all, totp }, without a network call\nawait baseveo.auth.mfa.unenroll({ factorId });"},{"language":"ts","code":"const { data } = await baseveo.auth.mfa.generateRecoveryCodes(); // aal2 session and a verified factor\n// data.codes: ten one-time codes such as 7k2mq-x9df4, shown only once\nawait baseveo.auth.mfa.verifyRecoveryCode({ code }); // after a password sign-in: session raised to aal2\nawait baseveo.auth.mfa.getRecoveryCodesStatus(); // { remaining, created_at }"}]}
---

Requires `MFA_ENCRYPTION_KEY` on the server side (`mfa_enabled` in `getSettings()`, `mfa_disabled` otherwise).

A correct code verifies the factor, raises the session to `aal2` and replaces the stored session. A wrong code answers `mfa_verification_failed`, with the reason in `error.details.reason` (`invalid_code`, `challenge_expired`, `too_many_attempts`…). Once a factor is verified, changing the password or the address, adding or removing a factor require an `aal2` session (`insufficient_aal` otherwise). RLS policies read the level through `baseveo.aal()`.

Recovery codes let a user who lost their device reach `aal2` without the app:

Generating codes again replaces the previous ones; each code works once. After `verifyRecoveryCode`, the user can remove the lost factor and enroll a new one. Removing the last verified factor removes the codes.
