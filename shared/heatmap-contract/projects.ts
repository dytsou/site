// Explicit mapping to the featured project source IDs, in carousel order.
// Must match the projects ProjectsSection renders (PROJECTS_CONTENTS filtered by `featured`).
// The slide count and projectIndex grouping below are derived from this list.
export const HEATMAP_PROJECTS = Object.freeze([
  Object.freeze({
    key: 'sdc-core',
    sourceId: 'NYCU-SDC/core-system-backend',
    label: 'SDC Core System',
  }),
  Object.freeze({
    key: 'koreji',
    sourceId: 'kore-ji/koreji-frontend',
    label: 'Koreji',
  }),
  Object.freeze({
    key: 'proximeeting',
    sourceId: 'dytsou/ProxiMeeting',
    label: 'ProxiMeeting',
  }),
  Object.freeze({
    key: 'when2meet',
    sourceId: 'dytsou/when2meet-to-gcal',
    label: 'when2meet-to-gcal',
  }),
  Object.freeze({ key: 'vaehor', sourceId: 'dytsou/vaehor', label: 'Vaehor' }),
  Object.freeze({
    key: 'wordcloud',
    sourceId: 'dytsou/wordcloud',
    label: 'Wordcloud',
  }),
  Object.freeze({
    key: 'immerslides',
    sourceId: 'dytsou/immerslides',
    label: 'Immerslides',
  }),
  Object.freeze({
    key: 'pattern',
    sourceId: 'dytsou/pattern',
    label: 'Pattern',
  }),
  Object.freeze({
    key: 'fastapi-docs-pages',
    sourceId: 'dytsou/fastAPI-docs-pages',
    label: 'FastAPI Docs Pages',
  }),
]);
