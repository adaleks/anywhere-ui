export const DEMO_COLUMNS = [
  { field: "name", header: "Name", sortable: true, filter: true },
  { field: "role", header: "Role", sortable: true, filter: true },
  { field: "status", header: "Status", align: "right" as const },
];

export const DEMO_ROWS = [
  { name: "Ada Lovelace", role: "Engineer", status: "Active" },
  { name: "Grace Hopper", role: "Admiral", status: "Active" },
  { name: "Linus Torvalds", role: "Engineer", status: "Away" },
  { name: "Margaret Hamilton", role: "Scientist", status: "Active" },
  { name: "Alan Turing", role: "Scientist", status: "Away" },
  { name: "Katherine Johnson", role: "Scientist", status: "Active" },
];

export const SIMPLE_COLUMNS = DEMO_COLUMNS.map(({ sortable, filter, ...column }) => column);

export const SORT_COLUMNS = DEMO_COLUMNS.map(({ filter, ...column }) => column);

/** Columns with typed filters: text, a fixed option list ("in") and numeric. */
export const FILTER_COLUMNS = [
  { field: "name", header: "Name", sortable: true, filter: true },
  {
    field: "role",
    header: "Role",
    filter: true,
    filterOptions: [
      { label: "Engineer", value: "Engineer" },
      { label: "Admiral", value: "Admiral" },
      { label: "Scientist", value: "Scientist" },
    ],
  },
  {
    field: "born",
    header: "Born",
    sortable: true,
    filter: true,
    filterType: "numeric" as const,
    align: "right" as const,
  },
];

export const FILTER_ROWS = [
  { name: "Ada Lovelace", role: "Engineer", born: 1815 },
  { name: "Grace Hopper", role: "Admiral", born: 1906 },
  { name: "Linus Torvalds", role: "Engineer", born: 1969 },
  { name: "Margaret Hamilton", role: "Scientist", born: 1936 },
  { name: "Alan Turing", role: "Scientist", born: 1912 },
  { name: "Katherine Johnson", role: "Scientist", born: 1918 },
];

/** Readable summary of the active filters for the demo state lines. */
export const describeFilters = (filters: Record<string, { value: any; matchMode?: string }>) => {
  const parts = Object.entries(filters || {})
    .filter(([, meta]) => {
      const value = meta?.value;
      if (Array.isArray(value)) return value.some((item) => item !== null && item !== "");
      return value !== null && value !== undefined && value !== "";
    })
    .map(([field, meta]) => {
      const value = Array.isArray(meta.value)
        ? meta.matchMode === "between"
          ? meta.value.map((item) => item ?? "…").join("–")
          : meta.value.join(", ")
        : meta.value;
      return `${field} ${meta.matchMode} ${value}`;
    });
  return parts.length ? parts.join("; ") : "none";
};
