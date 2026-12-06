# Auth and invitation workflow

## 1. Roles and authority

| Inviter | May invite |
|---|---|
| Platform Owner (`ayoubmalleh772@gmail.com`) | director, admin, coach — into a visible institution |
| director | admin, coach — into their own institution |
| admin | coach — into their own institution |
| coach | nobody |

The only platform role is `platform_owner`; institution roles are `director`, `admin`, and `coach`. No invitation can create a Platform Owner.

## 2. Sending an invitation

`app.create_invitation(email, name, role, institution_id)` checks the inviter's institution-scoped authority, validates the recipient, rejects duplicate active/pending memberships and duplicate live invitations, stores only a SHA-256 token hash, and sets a seven-day expiry. The raw token is returned once to the secured `invitation-email` Edge Function. Supabase Auth sends the invitation or magic link through its built-in delivery. No external SMTP provider is used.

## 3. Accepting an invitation

1. The recipient opens the invitation link from their email. Supabase Auth establishes a session and redirects to the app with `?invite=<token>`.
2. The recipient enters the invited email and chooses a password in the app.
3. The app verifies that the current Auth session email matches the invited email, then calls `auth.updateUser({ password })`.
4. The app calls `app.accept_invitation(token)` once.
5. The RPC validates the session, email, token, expiry and single-use state; creates or validates the profile; and creates or reactivates the institution membership with status `active` in the same transaction.
6. The recipient enters the application immediately and can later sign out and return with the chosen password.

Invitation acceptance does **not** call `signUp()` because the Edge Function already creates/invites new Auth users and sends a magic link to existing Auth users. This prevents the duplicate-account `User already registered` failure. Acceptance does not require `email_confirmed_at` and does not wait for Platform Owner approval. It still requires the Auth link session and an exact email match; no password is sent by email.

## 4. Resend, cancel and expiry

- Resending rotates the token, invalidates the previous token and resets the seven-day expiry.
- Cancelling invalidates the token.
- Expired, cancelled, accepted or reused tokens cannot be redeemed.
- Existing legacy pending memberships remain distinguishable from newly accepted invitations; a newly accepted invitation is never placed in the pending-approval queue.

## 5. Security boundaries

- The raw invitation token is never stored in the database.
- The browser never receives the service-role key.
- The invitation RPC requires an authenticated session and exact email match.
- Institutional access remains governed by the institution membership and RLS policies.
- The Platform Owner's platform-wide visibility does not grant automatic institutional write access.

## 6. Deployment note

Migration `20261206000000_0038_invitation_acceptance_immediate_activation.sql` is included in this source package. It has **not** been applied to the live Supabase project as part of ZIP editing. Live Auth email delivery, session restoration, RLS and browser end-to-end acceptance must be tested after an authorised deployment.
