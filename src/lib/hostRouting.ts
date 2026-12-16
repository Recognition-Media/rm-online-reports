// Maps hostname → per-property landing route. The landing route then
// redirects to that property's latest live report. Unknown hosts
// (localhost, raw CloudFront domain) fall through to /anthem.
export const HOST_TO_PROPERTY: Record<string, string> = {
  'reports.webbyawards.com': '/webby',
  'reports.anthemawards.com': '/anthem',
  'reports.lovieawards.com': '/lovie',
  'reports.tellyawards.com': '/telly',
  'reports.communicatorawards.com': '/communicator',
}

export function routeForHost(hostname: string): string {
  return HOST_TO_PROPERTY[hostname] ?? '/anthem'
}
