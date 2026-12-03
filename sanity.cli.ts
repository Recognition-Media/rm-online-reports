import { defineCliConfig } from 'sanity/cli'
// Lets `npx sanity login` / `npx sanity exec` find the project (used by scripts/map-copy-import.ts).
export default defineCliConfig({ api: { projectId: 'za6m18kc', dataset: 'production' } })
