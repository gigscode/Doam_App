function trimTrailingSlash(url: string) {
  return url.replace(/\/+$/, '')
}

export function getBaseUrl() {
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}

export function getTrustedOrigins() {
  const origins = new Set<string>([getBaseUrl()])

  if (process.env.NODE_ENV === 'development') {
    origins.add('http://localhost:3000')
  } else {
    if (process.env.VERCEL_URL) origins.add(`https://${process.env.VERCEL_URL}`)
    if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
      origins.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
    }
  }

  return [...origins]
}
