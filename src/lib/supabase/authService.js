// Supabase Auth integration for sign-in, invitations and membership context.
// supabase-js takes the schema separately from the function name: every app
// function is invoked through a schema selector followed by rpc with a plain
// (undotted) function name. Passing a dotted name such as "app.my_context" to
// rpc is incorrect and must not be used. App functions use an empty search_path.
// This service never activates a membership itself: approval remains a
// Platform Owner database operation.

import {
  getSupabase
} from '../supabaseClient.js'
import {
  MembershipNotActiveError,
  requireClient,
  unwrap
} from './errors.js'

export async function getContext() {
  const client = requireClient(getSupabase())
  const { data, error } = await client.schema('app').rpc('my_context')
  if (error) throw error
  return data
}

export async function assertActiveMembership() {
  const context = await getContext()
  if (!context?.active) throw new MembershipNotActiveError()
  return context
}

export async function signInWithPassword(email, password) {
  const client = requireClient(getSupabase())
  const { data, error } = await client.auth.signInWithPassword({ email, password })
  if (error) throw error
  return {
    user: data.user,
    session: data.session,
    context: await getContext()
  }
}

function invitationRedirectUrl(token) {
  if (typeof window === 'undefined' || !window.location?.origin) return ''
  return `${window.location.origin}/?invite=${encodeURIComponent(token)}`
}

/**
 * Creates the Auth account when needed, then redeems the one-time token.
 * When email confirmation is required, Supabase returns no session; in that
 * case the caller must open the invitation link, which establishes a PKCE
 * session before acceptExistingSessionInvitation() is called.
 */

export async function signUpAndAcceptInvitation(email, password, token) {
  const client = requireClient(getSupabase())
  const normalizedEmail = String(email || '').trim().toLowerCase()

  if (!normalizedEmail || !password || !token) {
    throw new Error('Email, password and invitation token are required')
  }

  const { data: sessionData, error: sessionError } =
    await client.auth.getSession()

  if (sessionError) throw sessionError

  let session = sessionData?.session || null
  let user = session?.user || null

  if (user && String(user.email || '').trim().toLowerCase() !== normalizedEmail) {
    throw new Error('The signed-in account does not match the invitation email')
  }

  if (!user) {
    const signUp = await client.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        emailRedirectTo: invitationRedirectUrl(token),
        data: { invitation_token: token }
      }
    })

    if (signUp.error) {
      const alreadyExists =
        signUp.error.status === 422 ||
        signUp.error.code === 'user_already_exists' ||
        /already registered|already exists/i.test(signUp.error.message || '')

      if (!alreadyExists) throw signUp.error

      // Existing Auth account. Never sign in with an unknown old password and
      // never claim the form password was set: without an email-verified
      // session there is no safe way to set a first password here. The
      // recipient opens the invitation/magic link from their inbox to
      // establish that session, then resubmits the form; the session branch
      // below sets their chosen password via updateUser before acceptance.
      const { data: retrySession } = await client.auth.getSession()
      if (retrySession?.session?.user) {
        user = retrySession.session.user
        session = retrySession.session
      } else {
        return {
          needsEmailConfirmation: true,
          user: null,
          session: null,
          institutionId: null,
          context: null
        }
      }
    } else {
      user = signUp.data.user
      session = signUp.data.session
    }
  }

  if (!user || !session) {
    return {
      needsEmailConfirmation: true,
      user,
      session: null,
      institutionId: null,
      context: null
    }
  }

  if (String(user.email || '').trim().toLowerCase() !== normalizedEmail) {
    throw new Error('Authenticated account does not match the invitation email')
  }

  // Email-verified session (invitation, magic or confirmation link): the
  // recipient sets their own password now, before redemption. This mirrors
  // the reference invite/recovery screen, which calls updateUser only after
  // the email link has established the session. Skipped when the form
  // password is empty (password already chosen at sign-up time).
  if (password) {
    const { error } = await client.auth.updateUser({ password })
    if (error) throw error
  }

  const institutionId = unwrap(
    await client.schema('app').rpc('accept_invitation', {
      p_token: token
    })
  )

  return {
    user,
    session,
    institutionId,
    context: await getContext()
  }
}


export async function acceptExistingSessionInvitation(token, password) {
  const client = requireClient(getSupabase())
  // After the confirmation/invitation link restores the session, the
  // recipient sets their own password before the token is redeemed.
  if (password) {
    const { error } = await client.auth.updateUser({ password })
    if (error) throw error
  }
  const institutionId = unwrap(await client.schema('app').rpc('accept_invitation', { p_token: token }))
  return { institutionId, context: await getContext() }
}

export async function signOut() {
  const client = requireClient(getSupabase())
  const { error } = await client.auth.signOut()
  if (error) throw error
}

export async function changePassword(newPassword) {
  const client = requireClient(getSupabase())
  const { data, error } = await client.auth.updateUser({ password: newPassword })
  if (error) throw error
  return data
}

export function onAuthStateChange(callback) {
  const client = requireClient(getSupabase())
  const { data } = client.auth.onAuthStateChange(callback)
  return () => data?.subscription?.unsubscribe?.()
}
