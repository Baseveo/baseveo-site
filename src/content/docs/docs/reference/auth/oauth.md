---
title: "OAuth"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

Sign-in with Google, GitHub, Apple, Microsoft or any OpenID Connect provider, using "authorization code" with PKCE and only that: no token goes through a URL.

1. The application draws a random `code_verifier` (43 to 128 characters), computes `code_challenge`, the SHA-256 of the verifier in base64url without `=`, and sends the browser to `GET /auth/v1/authorize?provider=github&redirect_to=…&code_challenge=…&code_challenge_method=S256`.
2. After signing in at the provider, the browser comes back to `redirect_to?code=…`.
3. The application exchanges this code and its `code_verifier` for a session through `POST /auth/v1/token?grant_type=pkce`.

`redirect_to` must have the origin of `SITE_URL` or of one of the web addresses of `ADDITIONAL_REDIRECT_URLS`, or start with one of its application addresses; if absent, it defaults to `SITE_URL`. The flow state lasts 10 minutes, the code 5 minutes; each can only be used once, and a wrong `code_verifier` burns the code.

## Google

| Variable | Default | Role |
| --- | --- | --- |
| `OAUTH_GOOGLE_CLIENT_ID`, `OAUTH_GOOGLE_CLIENT_SECRET` | empty | Enables Google sign-in |

## GitHub

| Variable | Default | Role |
| --- | --- | --- |
| `OAUTH_GITHUB_CLIENT_ID`, `OAUTH_GITHUB_CLIENT_SECRET` | empty | Enables GitHub sign-in |

## Microsoft

| Variable | Default | Role |
| --- | --- | --- |
| `OAUTH_MICROSOFT_CLIENT_ID`, `OAUTH_MICROSOFT_CLIENT_SECRET` | empty | Enables Microsoft sign-in |
| `OAUTH_MICROSOFT_TENANT` | `common` | `common`, `organizations` (work and school accounts), `consumers` (personal accounts), or one tenant's ID or domain |

Work, school and personal Microsoft accounts, through the Microsoft identity platform (Entra ID). Register an application in the Entra admin center with `PUBLIC_URL/auth/v1/callback` as web redirect URI, then set `OAUTH_MICROSOFT_CLIENT_ID`, `OAUTH_MICROSOFT_CLIENT_SECRET` and, to restrict who signs in, `OAUTH_MICROSOFT_TENANT` (`common` by default).

- With `common` and `organizations`, the ID token's issuer depends on the account's tenant: it must be `https://login.microsoftonline.com/<tid>/v2.0`, with the token's own `tid`. `organizations` refuses personal accounts; a tenant ID or domain accepts only that tenant.
- Microsoft does not say whether an address is verified, and a work or school tenant can give its users any address, even one it does not own. The address is therefore trusted only for a personal account, or when the optional `xms_edov` claim says that the tenant owns the address's domain. Add `xms_edov` to the ID token in the application's "Token configuration"; without it, a work or school account that is not linked yet comes back with `error=email_not_verified`, as for any provider that does not vouch for the address.

## Apple

| Variable | Default | Role |
| --- | --- | --- |
| `OAUTH_APPLE_CLIENT_ID`, `OAUTH_APPLE_TEAM_ID`, `OAUTH_APPLE_KEY_ID`, `OAUTH_APPLE_PRIVATE_KEY` | empty | Enables Sign in with Apple: Services ID, team ID, key ID and the content of the `.p8` key file (line breaks may be written `\n`) |

Sign in with Apple, on the web. In the Apple Developer account, create a Services ID with `PUBLIC_URL/auth/v1/callback` as return URL, and a Sign in with Apple key. Then set `OAUTH_APPLE_CLIENT_ID` (the Services ID), `OAUTH_APPLE_TEAM_ID`, `OAUTH_APPLE_KEY_ID` and `OAUTH_APPLE_PRIVATE_KEY` (the content of the `.p8` file).

- The client secret is a JWT signed with this key, made for each sign-in and valid for 5 minutes: there is no secret to renew.
- Apple sends the browser back with a form POST, which the gateway lets through without an API key.
- Apple gives the user's name only at the first sign-in, and outside the ID token: the service stores it as `user_metadata.full_name` when it creates the account. Later sign-ins, and accounts that already existed, do not change it.
- The address can be a private relay (`…@privaterelay.appleid.com`); Apple marks it as verified.
- Apple does not document PKCE: the service does not send it to Apple, and relies on the nonce and on the client secret. The application's own PKCE towards Baseveo does not change.

The other providers that give a name (`name` claim of Microsoft and OpenID Connect providers) store it the same way, as `full_name`.

On first sign-in, an existing account with the same address receives the provider's identity, provided the provider has verified the address; otherwise the browser comes back with `error=email_not_verified`. An unknown address gives an account without a password, already confirmed, unless `SIGNUP_ENABLED=false`: the browser then comes back with `error=signup_disabled`. An unconfirmed account loses its password and its sessions, as with a magic link. Other errors come back as `error=access_denied` (refused at the provider) or `error=server_error` (details in the service's logs).

## OpenID Connect providers

| Variable | Default | Role |
| --- | --- | --- |
| `OAUTH_OIDC_PROVIDERS` | empty | Names of the OpenID Connect providers, comma-separated: lowercase letters, digits and `_`, 32 characters at most, other than `google`, `github`, `apple`, `microsoft`, `email` and `anonymous` |
| `OAUTH_<NAME>_ISSUER` | required for each OpenID Connect provider | Issuer URL, in https (http only on `localhost`, for development) |
| `OAUTH_<NAME>_CLIENT_ID`, `OAUTH_<NAME>_CLIENT_SECRET` | required for each OpenID Connect provider | Baseveo's client at the provider |
| `OAUTH_<NAME>_SCOPES` | `email` | Scopes requested besides `openid`, separated by commas or spaces |

Any OpenID Connect provider (Keycloak, Authentik, Okta, Auth0, Zitadel, Dex, an enterprise identity provider…) is configured by its issuer: list the names chosen for them in `OAUTH_OIDC_PROVIDERS`, then give each one `OAUTH_<NAME>_ISSUER`, `OAUTH_<NAME>_CLIENT_ID` and `OAUTH_<NAME>_CLIENT_SECRET`. For example, with `OAUTH_OIDC_PROVIDERS=acme`, `OAUTH_ACME_ISSUER=https://idp.example.com/realms/acme` and the client registered at the provider with `PUBLIC_URL/auth/v1/callback` as redirect URI, the application sends the browser to `/auth/v1/authorize?provider=acme&…`.

- The service reads `ISSUER/.well-known/openid-configuration` at the first sign-in, not at startup, so it starts while the provider is down. The document must name the same issuer, and its endpoints must be https. It is read again every hour; if the provider does not answer, the previous document stays in use.
- The account comes from the ID token, whose signature is checked against the provider's keys (`jwks_uri`): RSA (RS*, PS*, 2048 bits at least), ECDSA (ES256, ES384, ES512) or Ed25519; never `none` or HMAC. The service also checks the issuer, the audience (the client ID), the authorized party, the expiry, the issue time (one minute of leeway) and the nonce of this sign-in. A key ID it does not know makes it read the keys again, at most once a minute, so key rotations need no restart.
- `sub` identifies the account at the provider. The address and `email_verified` come from the ID token, or from the userinfo endpoint when the ID token has no address. As for the other providers, only an address marked as verified can reach an existing account. The provider's `email_verified` is trusted as given: configure only a provider that verifies the addresses it vouches for, since its flag decides whether a sign-in joins an existing account with the same address.
- The client authenticates with `client_secret_basic`, or with `client_secret_post` when the provider supports only that.
- A provider's identities are stored under its name: renaming it in `OAUTH_OIDC_PROVIDERS` unlinks the accounts that signed in with it.

## Mobile and desktop applications

A native application gets the code back on its own scheme (RFC 8252): list its address in `ADDITIONAL_REDIRECT_URLS`, such as `myapp://auth/callback` or `com.example.app:/oauth` (the reverse domain form, which other applications are less likely to claim). It opens `/auth/v1/authorize?…&redirect_to=myapp://auth/callback` in the system browser (`ASWebAuthenticationSession`, Custom Tabs), receives `myapp://auth/callback?code=…`, and exchanges the code as above.

- `redirect_to` must start with an allowed application address: `myapp://auth/callback` allows `myapp://auth/callback/done`, not `myapp://other`. `myapp://` alone allows the whole scheme.
- Another application on the device can register the same scheme and receive the code. PKCE, which Baseveo requires, makes that code useless without the verifier, which stays in the application.
- Schemes that a browser runs or hands to other software (`javascript`, `data`, `file`, `blob`, `intent`, `mailto`…) are refused at startup.
