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

/** Order lines for the footer aggregates demo. */
export const ORDER_ROWS = [
  { item: "Keyboard", category: "Accessories", quantity: 12, price: 49.9 },
  { item: "Monitor 27\"", category: "Displays", quantity: 4, price: 289 },
  { item: "USB-C dock", category: "Accessories", quantity: 7, price: 129.5 },
  { item: "Laptop stand", category: "Accessories", quantity: 9, price: 39 },
  { item: "Monitor 32\"", category: "Displays", quantity: 2, price: 449 },
  { item: "Webcam", category: "Video", quantity: 6, price: 89.99 },
  { item: "Ring light", category: "Video", quantity: 3, price: 59 },
];

export const ORDER_COLUMNS = [
  { field: "item", header: "Item", sortable: true, filter: true, aggregate: "count" as const, footer: "Items" },
  {
    field: "category",
    header: "Category",
    filter: true,
    filterOptions: [
      { label: "Accessories", value: "Accessories" },
      { label: "Displays", value: "Displays" },
      { label: "Video", value: "Video" },
    ],
  },
  { field: "quantity", header: "Qty", sortable: true, align: "right" as const, aggregate: "sum" as const, footer: "Total" },
  { field: "price", header: "Price", sortable: true, align: "right" as const, aggregate: "average" as const, footer: "Avg" },
];

/* ---------- Lazy loading: a simulated server ---------- */

const LAZY_ROLES = ["Engineer", "Designer", "Manager", "Analyst"];

/** 120 customers held by the fake server of the lazy demo. */
export const LAZY_ROWS = Array.from({ length: 120 }, (_, index) => ({
  id: index + 1,
  name: `Customer ${String(index + 1).padStart(3, "0")}`,
  role: LAZY_ROLES[index % LAZY_ROLES.length],
  orders: (index * 7) % 50,
}));

export const LAZY_COLUMNS = [
  { field: "id", header: "ID", sortable: true, align: "right" as const, width: "5rem" },
  { field: "name", header: "Name", sortable: true, filter: true },
  {
    field: "role",
    header: "Role",
    sortable: true,
    filter: true,
    filterOptions: LAZY_ROLES.map((role) => ({ label: role, value: role })),
  },
  {
    field: "orders",
    header: "Orders",
    sortable: true,
    filter: true,
    filterType: "numeric" as const,
    filterMatchMode: "gte" as const,
    filterPlaceholder: "At least",
    align: "right" as const,
  },
];

const lazyMatch = (cell: any, meta: { value: any; matchMode?: string }) => {
  switch (meta.matchMode) {
    case "in":
      return meta.value.includes(cell);
    case "gte":
      return cell >= meta.value;
    case "equals":
      return cell === meta.value;
    default:
      return String(cell).toLowerCase().includes(String(meta.value).toLowerCase());
  }
};

/** Filters, sorts and pages LAZY_ROWS like a server would, after a short delay. */
export const fetchLazyPage = (request: {
  first: number;
  rows: number;
  sortField: string | null;
  sortOrder: 1 | -1;
  filters: Record<string, { value: any; matchMode?: string }>;
}): Promise<{ rows: any[]; total: number }> =>
  new Promise((resolve) => {
    setTimeout(() => {
      let result = LAZY_ROWS.filter((row) =>
        Object.entries(request.filters).every(([field, meta]) => lazyMatch(row[field], meta))
      );
      const { sortField, sortOrder } = request;
      if (sortField) {
        result = [...result].sort(
          (a, b) => (a[sortField] > b[sortField] ? 1 : a[sortField] < b[sortField] ? -1 : 0) * sortOrder
        );
      }
      resolve({ rows: result.slice(request.first, request.first + request.rows), total: result.length });
    }, 450);
  });

/* ---------- Multiple sort ---------- */

export const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };

export const TASK_ROWS = [
  { task: "Release notes", owner: "Ada", priority: "Medium", due: "2025-03-14" },
  { task: "Fix login bug", owner: "Grace", priority: "High", due: "2025-03-10" },
  { task: "Update icons", owner: "Linus", priority: "Low", due: "2025-03-21" },
  { task: "Security review", owner: "Ada", priority: "High", due: "2025-03-12" },
  { task: "Write tests", owner: "Margaret", priority: "Medium", due: "2025-03-10" },
  { task: "Polish docs", owner: "Alan", priority: "Low", due: "2025-03-12" },
  { task: "Ship hotfix", owner: "Grace", priority: "High", due: "2025-03-10" },
];

export const TASK_COLUMNS = [
  { field: "task", header: "Task", sortable: true },
  { field: "owner", header: "Owner", sortable: true },
  {
    field: "priority",
    header: "Priority",
    sortable: true,
    // Sort by rank, not alphabetically: High, Medium, Low.
    sortCompare: (left: string, right: string) => PRIORITY_RANK[left] - PRIORITY_RANK[right],
  },
  { field: "due", header: "Due", sortable: true, align: "right" as const },
];

/** "priority ↑, due ↓" for the demo state lines. */
export const describeSort = (metas: { field: string; order: number }[]) =>
  metas?.length ? metas.map((meta) => `${meta.field} ${meta.order === 1 ? "↑" : "↓"}`).join(", ") : "none";

/* ---------- Date and range filters ---------- */

export const EMPLOYEE_ROWS = [
  { name: "Ada Lovelace", department: "Engineering", joined: new Date(2018, 4, 14), salary: 82000 },
  { name: "Grace Hopper", department: "Operations", joined: new Date(2019, 8, 2), salary: 91000 },
  { name: "Linus Torvalds", department: "Engineering", joined: new Date(2020, 0, 20), salary: 76000 },
  { name: "Margaret Hamilton", department: "Research", joined: new Date(2021, 6, 5), salary: 99000 },
  { name: "Alan Turing", department: "Research", joined: new Date(2022, 2, 28), salary: 68000 },
  { name: "Katherine Johnson", department: "Operations", joined: new Date(2023, 10, 9), salary: 72000 },
];

export const formatDay = (date: Date) =>
  date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

export const EMPLOYEE_COLUMNS = [
  { field: "name", header: "Name", filter: true },
  {
    field: "department",
    header: "Department",
    filter: true,
    filterOptions: [
      { label: "Engineering", value: "Engineering" },
      { label: "Operations", value: "Operations" },
      { label: "Research", value: "Research" },
    ],
  },
  {
    field: "joined",
    header: "Joined",
    sortable: true,
    filter: true,
    filterType: "date" as const,
    filterMatchMode: "between" as const,
    showFilterMenu: true,
    body: (row: any) => formatDay(row.joined),
  },
  {
    field: "salary",
    header: "Salary",
    sortable: true,
    filter: true,
    filterType: "numeric" as const,
    filterMatchMode: "between" as const,
    align: "right" as const,
    body: (row: any) => row.salary.toLocaleString(),
  },
];

/* ---------- Row events, expansion, groups and reordering ---------- */

/** Projects with details for the row expansion and row events demos. */
export const PROJECT_ROWS = [
  { id: 1, name: "Analytical Engine", lead: "Ada Lovelace", status: "Active", budget: 120000, tasks: ["Card reader", "Mill design", "Notes G"] },
  { id: 2, name: "COBOL", lead: "Grace Hopper", status: "Active", budget: 98000, tasks: ["Compiler", "Standard library"] },
  { id: 3, name: "Kernel", lead: "Linus Torvalds", status: "Paused", budget: 45000, tasks: ["Scheduler", "File systems", "Drivers", "Release"] },
  { id: 4, name: "Apollo Guidance", lead: "Margaret Hamilton", status: "Active", budget: 210000, tasks: ["Priority display", "Restart logic"] },
  { id: 5, name: "Bombe", lead: "Alan Turing", status: "Done", budget: 64000, tasks: ["Rotor wiring", "Menus"] },
];

export const PROJECT_COLUMNS = [
  { field: "name", header: "Project", sortable: true },
  { field: "lead", header: "Lead", sortable: true },
  { field: "status", header: "Status" },
  { field: "budget", header: "Budget", align: "right" as const, sortable: true, body: (row: any) => "$" + row.budget.toLocaleString() },
];

/** Staff grouped by team in the row groups demo. */
export const STAFF_ROWS = [
  { name: "Ada Lovelace", team: "Engineering", role: "Lead", salary: 128000 },
  { name: "Linus Torvalds", team: "Engineering", role: "Developer", salary: 112000 },
  { name: "Ken Thompson", team: "Engineering", role: "Developer", salary: 109000 },
  { name: "Grace Hopper", team: "Operations", role: "Lead", salary: 121000 },
  { name: "Katherine Johnson", team: "Operations", role: "Analyst", salary: 94000 },
  { name: "Margaret Hamilton", team: "Research", role: "Lead", salary: 131000 },
  { name: "Alan Turing", team: "Research", role: "Scientist", salary: 117000 },
];

export const STAFF_COLUMNS = [
  { field: "name", header: "Name" },
  { field: "role", header: "Role" },
  { field: "salary", header: "Salary", align: "right" as const, body: (row: any) => row.salary.toLocaleString() },
];

/** Monthly sales for the cell selection demo. */
export const SALES_ROWS = [
  { region: "North", jan: 120, feb: 135, mar: 150, apr: 142 },
  { region: "South", jan: 98, feb: 104, mar: 117, apr: 125 },
  { region: "East", jan: 143, feb: 139, mar: 158, apr: 166 },
  { region: "West", jan: 87, feb: 92, mar: 101, apr: 99 },
];

export const SALES_COLUMNS = [
  { field: "region", header: "Region" },
  { field: "jan", header: "Jan", align: "right" as const },
  { field: "feb", header: "Feb", align: "right" as const },
  { field: "mar", header: "Mar", align: "right" as const },
  { field: "apr", header: "Apr", align: "right" as const },
];

/** Release checklist for the row reorder demo. */
export const CHECKLIST_ROWS = [
  { id: 1, step: "Freeze the branch", owner: "Ada" },
  { id: 2, step: "Run the full test suite", owner: "Grace" },
  { id: 3, step: "Update the changelog", owner: "Linus" },
  { id: 4, step: "Tag the release", owner: "Margaret" },
  { id: 5, step: "Publish packages", owner: "Alan" },
];

export const CHECKLIST_COLUMNS = [
  { rowReorder: true },
  { field: "step", header: "Step" },
  { field: "owner", header: "Owner" },
];

/* ---------- Column resizing, reordering, pinning and grouped headers ---------- */

/** Quarterly revenue per region (thousands) for the column demos. */
export const REVENUE_ROWS = [
  { region: "North", manager: "Ada Lovelace", q1: 120, q2: 135, q3: 150, q4: 142 },
  { region: "South", manager: "Grace Hopper", q1: 98, q2: 104, q3: 117, q4: 125 },
  { region: "East", manager: "Linus Torvalds", q1: 143, q2: 139, q3: 158, q4: 166 },
  { region: "West", manager: "Margaret Hamilton", q1: 87, q2: 92, q3: 101, q4: 99 },
  { region: "Central", manager: "Alan Turing", q1: 110, q2: 118, q3: 109, q4: 131 },
].map((row) => ({ ...row, total: row.q1 + row.q2 + row.q3 + row.q4 }));

/** Pinned region and total around quarter columns that scroll. */
export const PINNED_COLUMNS = [
  { field: "region", header: "Region", frozen: true, minWidth: 120 },
  { field: "manager", header: "Manager", minWidth: 190 },
  { field: "q1", header: "Q1 revenue", align: "right" as const, minWidth: 140 },
  { field: "q2", header: "Q2 revenue", align: "right" as const, minWidth: 140 },
  { field: "q3", header: "Q3 revenue", align: "right" as const, minWidth: 140 },
  { field: "q4", header: "Q4 revenue", align: "right" as const, minWidth: 140 },
  { field: "total", header: "Total", align: "right" as const, frozen: "end" as const, minWidth: 110 },
];

/** Columns under nested header groups. */
export const GROUPED_COLUMNS = [
  { field: "region", header: "Region" },
  { field: "manager", header: "Manager" },
  { field: "q1", header: "Q1", align: "right" as const, group: ["Revenue", "First half"] },
  { field: "q2", header: "Q2", align: "right" as const, group: ["Revenue", "First half"] },
  { field: "q3", header: "Q3", align: "right" as const, group: ["Revenue", "Second half"] },
  { field: "q4", header: "Q4", align: "right" as const, group: ["Revenue", "Second half"] },
  { field: "total", header: "Total", align: "right" as const },
];

/** People columns with resize limits. */
export const RESIZE_COLUMNS = [
  { field: "name", header: "Name", minWidth: 140 },
  { field: "role", header: "Role", minWidth: 100, maxWidth: 260 },
  { field: "status", header: "Status", minWidth: 90 },
];

/* ---------- Editing ---------- */

export const ROLE_OPTIONS = ["Engineer", "Designer", "Manager", "Analyst"].map((role) => ({
  label: role,
  value: role,
}));

/** Rows for the editing demos: every field has an editor. */
export const EDIT_ROWS = [
  { id: 1, name: "Ada Lovelace", role: "Engineer", salary: 82000, start: new Date(2018, 4, 14), remote: true },
  { id: 2, name: "Grace Hopper", role: "Manager", salary: 91000, start: new Date(2019, 8, 2), remote: false },
  { id: 3, name: "Linus Torvalds", role: "Engineer", salary: 76000, start: new Date(2020, 0, 20), remote: true },
  { id: 4, name: "Margaret Hamilton", role: "Analyst", salary: 99000, start: new Date(2021, 6, 5), remote: false },
];

export const formatSalary = (value: number) =>
  typeof value === "number" ? value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }) : "";

const positiveSalary = (value: number) =>
  typeof value === "number" && value > 0 ? null : "Salary must be above 0";

export const CELL_EDIT_COLUMNS = [
  { field: "name", header: "Name", editor: "text" as const, required: true, minWidth: 160 },
  {
    field: "role",
    header: "Role",
    editor: "dropdown" as const,
    editorProps: { options: ROLE_OPTIONS },
    minWidth: 140,
  },
  {
    field: "salary",
    header: "Salary",
    editor: "number" as const,
    editorProps: { mode: "currency", currency: "USD", locale: "en-US", maxFractionDigits: 0 },
    validator: positiveSalary,
    align: "right" as const,
    minWidth: 130,
    body: (row: any) => formatSalary(row.salary),
  },
  {
    field: "start",
    header: "Start date",
    editor: "date" as const,
    minWidth: 150,
    body: (row: any) => formatDay(row.start),
  },
  {
    field: "remote",
    header: "Remote",
    editor: "checkbox" as const,
    align: "center" as const,
    minWidth: 90,
    body: (row: any) => (row.remote ? "Yes" : "No"),
  },
];

export const ROW_EDIT_COLUMNS = [
  ...CELL_EDIT_COLUMNS.filter((column) => column.field !== "start"),
  // Pinned, so Save and Cancel stay in view on narrow screens.
  { rowEditor: true, frozen: "end" as const },
];

/** Describes the changes of an `aOnEditComplete` event. */
export const describeChanges = (changes: Record<string, any>) => {
  const entries = Object.entries(changes || {});
  if (!entries.length) return "no changes";
  return entries
    .map(([field, value]) => {
      if (value instanceof Date) return `${field} → ${formatDay(value)}`;
      if (field === "salary") return `${field} → ${formatSalary(value)}`;
      return `${field} → ${value}`;
    })
    .join(", ");
};

/* ---------- Virtual scrolling ---------- */

const FIRST_NAMES = ["Ada", "Grace", "Linus", "Margaret", "Alan", "Barbara", "Dennis", "Frances", "Ken", "Radia"];
const LAST_NAMES = ["Lovelace", "Hopper", "Torvalds", "Hamilton", "Turing", "Liskov", "Ritchie", "Allen", "Thompson", "Perlman"];
const CITIES = ["Belgrade", "Berlin", "Lisbon", "Oslo", "Toronto", "Austin", "Kyoto"];

/** `count` generated people, the same on every load. */
export const makePeople = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `${FIRST_NAMES[index % 10]} ${LAST_NAMES[Math.floor(index / 10) % 10]}`,
    city: CITIES[(index * 7) % CITIES.length],
    score: (index * 37) % 101,
  }));

export const VIRTUAL_ROWS = makePeople(10000);

export const VIRTUAL_COLUMNS = [
  { field: "id", header: "ID", sortable: true, align: "right" as const, width: "6rem" },
  { field: "name", header: "Name", sortable: true },
  { field: "city", header: "City", sortable: true },
  { field: "score", header: "Score", sortable: true, align: "right" as const },
];

const SERVER_PEOPLE = makePeople(50000);

/** A fake server for lazy virtual scrolling: 50,000 people, sorted and sliced per request. */
export const fetchPeopleBlock = (request: {
  first: number;
  rows: number;
  sortField: string | null;
  sortOrder: 1 | -1;
}): Promise<{ rows: any[]; total: number }> =>
  new Promise((resolve) => {
    setTimeout(() => {
      const { first, rows, sortField, sortOrder } = request;
      const sorted = sortField
        ? [...SERVER_PEOPLE].sort(
            (a, b) => (a[sortField] > b[sortField] ? 1 : a[sortField] < b[sortField] ? -1 : 0) * sortOrder
          )
        : SERVER_PEOPLE;
      resolve({ rows: sorted.slice(first, first + rows), total: SERVER_PEOPLE.length });
    }, 350);
  });

/* ---------- Export and print ---------- */

export const EXPORT_ROWS = [
  { id: 1, name: "Ada Lovelace", team: "Core, Infra", salary: 82000, start: new Date(2018, 4, 14), remote: true },
  { id: 2, name: "Grace Hopper", team: "Compilers", salary: 91000, start: new Date(2019, 8, 2), remote: false },
  { id: 3, name: "Linus Torvalds", team: "Kernel", salary: 76000, start: new Date(2020, 0, 20), remote: true },
  { id: 4, name: 'Margaret "Maggie" Hamilton', team: "Flight software", salary: 99000, start: new Date(2021, 6, 5), remote: false },
  { id: 5, name: "Alan Turing", team: "Research", salary: 88000, start: new Date(2017, 2, 1), remote: true },
  { id: 6, name: "Barbara Liskov", team: "Core, Languages", salary: 95000, start: new Date(2016, 10, 7), remote: false },
];

export const EXPORT_COLUMNS = [
  { field: "id", header: "#", exportHeader: "Employee ID", align: "right" as const, width: "4rem" },
  { field: "name", header: "Name", sortable: true, filter: true },
  { field: "team", header: "Team", sortable: true },
  {
    field: "salary",
    header: "Salary",
    sortable: true,
    align: "right" as const,
    body: (row: any) => formatSalary(row.salary),
  },
  { field: "start", header: "Start date", sortable: true, body: (row: any) => formatDay(row.start) },
  {
    field: "remote",
    header: "Remote",
    body: (row: any) => (row.remote ? "Yes" : "No"),
    exportFormatter: (value: boolean) => (value ? "yes" : "no"),
  },
];
