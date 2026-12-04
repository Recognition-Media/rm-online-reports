/**
 * The Segment source middleware, as the JS text the snippet in AnalyticsScripts.tsx inlines.
 *
 * Adds `report_slug` and `property` to every page and track event (unless the event already set them), and
 * `gate_variant` when the visitor is in a sign-up form split test. The variant is only known in the browser
 * (the page is a static export), so it is read at send time from `window.__rmGateVariant`, which the map
 * report sets as soon as the visitor is assigned (see useGateSplit.ts).
 */
export function segmentMiddlewareSource(defaults: { report_slug: string | null; property: string | null }): string {
  return `analytics.addSourceMiddleware(function(m){var o=m.payload.obj,d=${JSON.stringify(defaults)};if(o.type==="track"||o.type==="page"){o.properties=o.properties||{};for(var k in d){if(d[k]!=null&&o.properties[k]==null)o.properties[k]=d[k]}var gv=window.__rmGateVariant;if(gv&&o.properties.gate_variant==null)o.properties.gate_variant=gv}m.next(m.payload)});`
}
