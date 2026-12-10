import { getPageExperimentForPath, normalizeExperimentPath } from '@/lib/experiments/registry'

export function shouldProxyMarketingExperiment(pathname: string, method = 'GET') {
  if (method !== 'GET' && method !== 'HEAD') return false

  const normalized = normalizeExperimentPath(pathname)
  if (normalized.startsWith('/__exp') || normalized.startsWith('/__story')) return false

  return Boolean(getPageExperimentForPath(normalized))
}

export function getExperimentRewritePath(pathname: string, code: string) {
  const normalized = normalizeExperimentPath(pathname)
  if (normalized === '/') return `/__exp/${code}`
  return `/__exp/${code}${normalized}`
}


/** The story homepage reads the address, so it is rendered per request on its own route
 * and the current homepage stays static. */
export function getStoryRewritePath(code: string) {
  return `/__story/${code}`
}
