// Community Talk → city. The answer data carries event names only (e.g. "DEPT", "TBWA\\Neboko"),
// so this stays empty until Jordana or the events team confirms the mapping.
// Once filled: add `city` to drawer answers in themes.ts. The themes test then
// fails until every city appears in at least one drawer.
export const EVENT_CITY: Record<string, string> = {}

export const CITIES: string[] = [...new Set(Object.values(EVENT_CITY))]
