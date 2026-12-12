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
