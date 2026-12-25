/** Reading order and examples for the routes in the Auth README. */
export interface Operation {
  route: string;
  slug: string;
  title: string;
  summary: string;
  topic: keyof typeof topics;
  sample?: string;
  body?: Record<string, unknown>;
  errors?: string[];
}

const email = 'alice@example.com';
const password = '<your-password>';
const data = { name: 'Alice' };

/** The README owns the contract. These labels organize it by task. */
export const groups: { title: string; entries: Operation[] }[] = [
  {
    title: 'Sign-in & sessions',
    entries: [
      {
        route: 'POST /signup', slug: 'sign-up', title: 'Sign up',
        summary: 'Create an account with an email address and password. If confirmation is required, verify the email before starting a session.',
        topic: 'emails', sample: 'signUp', body: { email, password, data },
        errors: ['invalid_email', 'weak_password', 'email_taken', 'signup_disabled', 'invalid_redirect'],
      },
      {
        route: 'POST /token?grant_type=password', slug: 'sign-in', title: 'Sign in with a password',
        summary: 'Exchange an email address and password for a session.',
        topic: 'sessions', sample: 'signInWithPassword', body: { email, password },
        errors: ['invalid_grant', 'email_not_confirmed', 'user_banned', 'rate_limited'],
      },
      {
        route: 'POST /anonymous', slug: 'sign-in-anonymously', title: 'Sign in anonymously',
        summary: 'Start a session without an email address. The user can later add an email and keep the same ID.',
        topic: 'anonymous-sign-in', sample: 'signInAnonymously', body: { data: { cart: 3 } },
        errors: ['anonymous_sign_in_disabled'],
      },
      {
        route: 'POST /token?grant_type=refresh_token', slug: 'refresh-session', title: 'Refresh a session',
        summary: 'Exchange the refresh token for a new session.', topic: 'sessions',
        body: { refresh_token: '<refresh-token>' }, errors: ['invalid_grant'],
      },
      {
        route: 'POST /logout', slug: 'sign-out', title: 'Sign out',
        summary: 'End the current session, all sessions or all other sessions. Issued access tokens remain valid until they expire.',
        topic: 'sessions', sample: 'signOut', errors: ['invalid_token', 'invalid_request'],
      },
    ],
  },
  {
    title: 'Email links & codes',
    entries: [
      {
        route: 'POST /otp', slug: 'send-otp', title: 'Send a magic link',
        summary: 'Email a sign-in link and a one-time code. Set create_user to false to limit sign-in to existing accounts.',
        topic: 'emails', sample: 'signInWithOtp', body: { email }, errors: ['email_disabled', 'invalid_redirect'],
      },
      {
        route: 'POST /verify', slug: 'verify-email', title: 'Verify a link or code',
        summary: 'Redeem an email token or a six-digit code. Only one of the two can be used.',
        topic: 'emails', sample: 'verifyOtp', body: { type: 'magiclink', email, code: '123456' },
        errors: ['invalid_link', 'rate_limited', 'email_taken'],
      },
      {
        route: 'POST /resend', slug: 'resend', title: 'Resend confirmation',
        summary: 'Send another sign-up confirmation email.', topic: 'emails', sample: 'resend', body: { email },
        errors: ['email_disabled', 'invalid_redirect'],
      },
      {
        route: 'POST /recover', slug: 'recover', title: 'Reset a password',
        summary: 'Request a recovery email. Verify the link or code, then update the password in the resulting session.',
        topic: 'emails', sample: 'resetPasswordForEmail', body: { email, redirect_to: 'https://app.example/reset' },
        errors: ['email_disabled', 'invalid_redirect'],
      },
    ],
  },
  {
    title: 'OAuth & PKCE',
    entries: [
      {
        route: 'GET /authorize', slug: 'authorize', title: 'Start OAuth sign-in',
        summary: 'Open the authorization URL in the browser. Keep the PKCE verifier for the code exchange.',
        topic: 'oauth', sample: 'signInWithOAuth', errors: ['unsupported_provider', 'invalid_redirect'],
      },
      {
        route: 'GET /callback', slug: 'callback', title: 'Provider callback',
        summary: 'The provider redirects the browser here. Start the flow with the authorization URL instead of calling this endpoint directly.',
        topic: 'oauth', errors: ['invalid_state'],
      },
      {
        route: 'POST /callback', slug: 'apple-callback', title: 'Apple callback',
        summary: 'Apple posts a form to this endpoint. The browser then returns to your application.',
        topic: 'oauth', errors: ['invalid_state'],
      },
      {
        route: 'POST /token?grant_type=pkce', slug: 'exchange-code', title: 'Exchange a code',
        summary: 'Redeem the single-use authorization code with the original PKCE verifier.',
        topic: 'oauth', sample: 'exchangeCodeForSession', body: { auth_code: '<code>', code_verifier: '<verifier>' },
        errors: ['invalid_grant'],
      },
    ],
  },
  {
    title: 'User profile',
    entries: [
      {
        route: 'GET /user', slug: 'get-user', title: 'Get the current user',
        summary: 'Read the account associated with an access token.', topic: 'sessions', sample: 'getUser',
      },
      {
        route: 'PUT /user', slug: 'update-user', title: 'Update the current user',
        summary: 'Change profile metadata, email or password. Changing credentials requires fresh proof of identity.',
        topic: 'profile', sample: 'updateUser', body: { data: { theme: 'dark', lang: null } },
        errors: ['reauthentication_needed', 'reauthentication_not_valid', 'insufficient_aal', 'weak_password'],
      },
      {
        route: 'POST /reauthenticate', slug: 'reauthenticate', title: 'Request a security code',
        summary: 'Email a code for a sensitive profile change in this session.', topic: 'profile', sample: 'reauthenticate',
        errors: ['email_disabled', 'anonymous_user', 'rate_limited'],
      },
    ],
  },
  {
    title: 'Multi-factor authentication',
    entries: [
      {
        route: 'POST /factors', slug: 'enroll-factor', title: 'Enroll a factor',
        summary: 'Register an authenticator app. Display the QR code now, then verify the factor.',
        topic: 'second-factor', sample: 'mfa.enroll', body: { factor_type: 'totp', friendly_name: 'Phone', issuer: 'My app' },
        errors: ['factor_name_taken', 'too_many_factors', 'insufficient_aal', 'anonymous_user'],
      },
      {
        route: 'POST /factors/{id}/challenge', slug: 'challenge-factor', title: 'Create a challenge',
        summary: 'Start a five-minute challenge for this factor and session.', topic: 'second-factor', errors: ['factor_not_found'],
      },
      {
        route: 'POST /factors/{id}/verify', slug: 'verify-factor', title: 'Verify a challenge',
        summary: 'Exchange the challenge ID and authenticator code for an aal2 session.',
        topic: 'second-factor', body: { challenge_id: '<challenge-id>', code: '123456' }, errors: ['mfa_verification_failed', 'rate_limited'],
      },
      {
        route: 'DELETE /factors/{id}', slug: 'remove-factor', title: 'Remove a factor',
        summary: 'Remove a factor from the current account.', topic: 'second-factor', sample: 'mfa.unenroll', errors: ['insufficient_aal', 'factor_not_found'],
      },
      {
        route: 'POST /recovery-codes', slug: 'create-recovery-codes', title: 'Generate recovery codes',
        summary: 'Replace existing recovery codes. Show the new codes to the user once.', topic: 'second-factor',
        sample: 'mfa.generateRecoveryCodes', errors: ['no_verified_factor', 'insufficient_aal'],
      },
      {
        route: 'GET /recovery-codes', slug: 'recovery-status', title: 'Check remaining codes',
        summary: 'Check when recovery codes were last generated and how many remain.', topic: 'second-factor', sample: 'mfa.getRecoveryCodesStatus',
      },
      {
        route: 'POST /recovery-codes/verify', slug: 'verify-recovery-code', title: 'Use a recovery code',
        summary: 'Use a single recovery code in place of a TOTP challenge.', topic: 'second-factor',
        sample: 'mfa.verifyRecoveryCode', body: { code: '7k2mq-x9df4' }, errors: ['mfa_verification_failed', 'rate_limited'],
      },
    ],
  },
  {
    title: 'Administration',
    entries: [
      {
        route: 'GET /admin/users', slug: 'list-users', title: 'List users',
        summary: 'Browse accounts from newest to oldest. Filter by email or anonymous status.', topic: 'administration', sample: 'admin.listUsers',
      },
      {
        route: 'POST /admin/users', slug: 'create-user', title: 'Create a user',
        summary: 'Create a confirmed account without opening a session.', topic: 'administration', sample: 'admin.createUser',
        body: { email, password }, errors: ['invalid_email', 'weak_password', 'email_taken'],
      },
      {
        route: 'GET /admin/users/{id}', slug: 'find-user', title: 'Find a user by ID',
        summary: 'Look up an account, including a soft-deleted one.', topic: 'administration', sample: 'admin.getUserById', errors: ['user_not_found'],
      },
      {
        route: 'PUT /admin/users/{id}', slug: 'edit-user', title: 'Edit a user',
        summary: 'Change only the specified account fields. A password change or ban closes all sessions.', topic: 'administration',
        sample: 'admin.updateUserById', body: { app_metadata: { plan: 'pro' }, ban_duration: '24h' }, errors: ['user_not_found', 'invalid_request'],
      },
      {
        route: 'DELETE /admin/users/{id}', slug: 'delete-user', title: 'Delete a user',
        summary: 'Deletion is permanent by default. The example uses soft deletion, which erases personal data but keeps the row.',
        topic: 'administration', sample: 'admin.deleteUser', errors: ['user_not_found'],
      },
      {
        route: 'DELETE /admin/users/{id}/factors/{factor_id}', slug: 'delete-user-factor', title: 'Remove a user’s factor',
        summary: 'Remove a factor for someone who has lost their device.', topic: 'administration', sample: 'admin.deleteFactor', errors: ['factor_not_found'],
      },
      {
        route: 'POST /admin/generate_link', slug: 'generate-link', title: 'Generate a link',
        summary: 'Create a link for delivery by your own server. Auth does not send an email.',
        topic: 'administration', sample: 'admin.generateLink', body: { type: 'recovery', email }, errors: ['links_disabled', 'user_not_found'],
      },
      {
        route: 'POST /invite', slug: 'invite-user', title: 'Invite a user',
        summary: 'Create an account and send an invitation by email.', topic: 'administration', sample: 'admin.inviteUserByEmail',
        body: { email, data: { team: 'ops' } }, errors: ['email_taken'],
      },
    ],
  },
  {
    title: 'Service',
    entries: [
      { route: 'GET /settings', slug: 'settings', title: 'Get settings', summary: 'Check which sign-in methods are available.', topic: 'configuration', sample: 'getSettings' },
      { route: 'GET /.well-known/jwks.json', slug: 'public-keys', title: 'Get public keys', summary: 'Retrieve the public keys used to verify access tokens.', topic: 'sessions' },
      { route: 'GET /healthz', slug: 'health', title: 'Check service health', summary: 'Check that Auth is running through the gateway.', topic: 'running' },
      { route: 'GET /readyz', slug: 'ready', title: 'Check readiness', summary: 'Check that Auth can serve requests now, database included.', topic: 'readiness' },
    ],
  },
];

/** Routes that only the server of an application calls, with @baseveo/ssr: listed with their topic. */
export const applicationRoutes = ['GET /session', 'POST /realtime-token'];
/** Routes that the public gateway never serves. */
export const internalRoutes = ['POST /internal/sessions/resolve'];

/** Supporting sections linked from operations and from old README anchors. */
export const topics = {
  sessions: 'Sessions and users',
  'server-rendered-sessions': 'Sessions of server-rendered applications',
  administration: 'Admin permissions',
  profile: 'Profile',
  'second-factor': 'Second factor',
  'anonymous-sign-in': 'Anonymous sign-in',
  'metadata-in-policies': 'Metadata in policies',
  errors: 'Errors',
  emails: 'Emails',
  oauth: 'OAuth',
  configuration: 'Configuration',
  cleanup: 'Cleanup',
  running: 'Running',
  readiness: 'Readiness',
} as const;
