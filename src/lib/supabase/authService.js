// Supabase Auth integration for sign-in, invitations and membership context.
// supabase-js takes the schema separately from the function name: every app
// function is invoked through a schema selector followed by rpc with a plain
// (undotted) function name. Passing a dotted name such as "app.my_context" to
// rpc is incorrect and must not be used. App functions use an empty search_path.
// Invitation acceptance activates the invited institution membership atomically
// in the database RPC; this client only establishes the invited user's session.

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
 * Redeems an invitation after the recipient has opened the Supabase Auth link.
 * The email link establishes the session; the recipient chooses their password
 * here, then the database atomically activates the invited membership. Never
 * call signUp here: invitation-email already creates/invites the Auth user, and
 * a second signup causes the real-world "User already registered" failure.
 */
export async function acceptInvitationWithSession(email, password, token) {
  const client = requireClient(getSupabase())
  const normalizedEmail = String(email || '').trim().toLowerCase()

  if (!normalizedEmail || !password || !token) {
    throw new Error('Email, password and invitation token are required')
  }

  const { data, error: sessionError } = await client.auth.getSession()
  if (sessionError) throw sessionError
  const session = data?.session || null
  const user = session?.user || null

  if (!session || !user) {
    return {
      needsInvitationSession: true,
      user: null,
      session: null,
      institutionId: null,
      context: null
    }
  }

  if (String(user.email || '').trim().toLowerCase() !== normalizedEmail) {
    throw new Error('The signed-in account does not match the invitation email')
  }

  const { error: passwordError } = await client.auth.updateUser({ password })
  if (passwordError) throw passwordError

  const institutionId = unwrap(await client.schema('app').rpc('accept_invitation', {
    p_token: token
  }))

  return { user, session, institutionId, context: await getContext() }
}

export async function acceptExistingSessionInvitation(token, password) {
  const client = requireClient(getSupabase())
  const { data, error: sessionError } = await client.auth.getSession()
  if (sessionError) throw sessionError
  if (!data?.session?.user) {
    return { needsInvitationSession: true, user: null, session: null, institutionId: null, context: null }
  }
  if (password) {
    const { error } = await client.auth.updateUser({ password })
    if (error) throw error
  }
  const institutionId = unwrap(await client.schema('app').rpc('accept_invitation', { p_token: token }))
  return { user: data.session.user, session: data.session, institutionId, context: await getContext() }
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
