type AuthErrorLike = { code?: string; message?: string; status?: number } | null | undefined

function parts(error: AuthErrorLike) {
  return {
    code: (error?.code ?? '').toLowerCase(),
    message: (error?.message ?? '').toLowerCase(),
    status: error?.status,
  }
}

function isRateLimit(error: AuthErrorLike) {
  const { code, message, status } = parts(error)
  return (
    status === 429 ||
    code.includes('rate_limit') ||
    code.includes('too_many') ||
    message.includes('too many') ||
    message.includes('rate limit')
  )
}

// Only the credential/existence signal is generic. Errors the person must act on
// (confirm email, weak password, rate limits) say what to do, and anything
// unexpected is reported as unexpected instead of as a wrong password.
export function describeSignInError(error: AuthErrorLike) {
  if (!error) return 'Something went wrong. Try again.'
  const { code, message } = parts(error)

  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return 'Confirm your email first. The link is in your inbox.'
  }
  if (isRateLimit(error)) return 'Too many tries. Wait a moment, then try again.'
  return 'That email and password do not match. Try again.'
}

export function describeSignUpError(error: AuthErrorLike) {
  if (!error) return 'Something went wrong. Try again.'
  const { code, message } = parts(error)

  if (code === 'weak_password' || message.includes('password should be')) {
    return 'Choose a stronger password. At least 8 characters.'
  }
  if (code === 'email_address_invalid' || message.includes('invalid email')) {
    return 'Enter a valid email address.'
  }
  if (code === 'email_address_not_authorized') {
    return 'We cannot send email to that address. Try a different one.'
  }
  if (isRateLimit(error)) return 'Too many tries. Wait a moment, then try again.'
  if (code === 'validation_failed' || code === 'signup_disabled') {
    return 'Check the details you entered and try again.'
  }
  return 'We could not create your account. Try again.'
}

export function describePasswordResetRequestError(error: AuthErrorLike) {
  if (isRateLimit(error)) return 'Too many reset requests. Wait small before you try again.'
  if (!error) return 'Something went wrong. Try again.'
  return 'We could not send the reset link. Check your connection and try again.'
}

export function describePasswordUpdateError(error: AuthErrorLike) {
  if (!error) return 'Something went wrong. Try again.'
  const { code, message } = parts(error)

  if (code === 'weak_password' || message.includes('password should be')) {
    return 'Choose a stronger password. At least 8 characters.'
  }
  if (code === 'same_password' || message.includes('should be different')) {
    return 'Pick a password you have not used on this account before.'
  }
  if (code === 'session_not_found' || code === 'user_not_found' || message.includes('session')) {
    return 'That reset link don expire. Request a fresh one.'
  }
  if (isRateLimit(error)) return 'Too many tries. Wait a moment, then try again.'
  return 'We could not save that password. Try again.'
}
