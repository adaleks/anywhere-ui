export const THEMES = [
  {
    label: "Default violet",
    value: "",
    mode: "Light",
    primary: "#8f00ff",
    surface: "#ffffff",
  },
  {
    label: "Light purple",
    value: "anywhere-default-light-purple",
    mode: "Light",
    primary: "#9932cc",
    surface: "#ffffff",
  },
  {
    label: "Dark violet",
    value: "anywhere-default-dark-violet",
    mode: "Dark",
    primary: "#c75aae",
    surface: "#1e1e1e",
  },
  {
    label: "Dark purple",
    value: "anywhere-default-dark-purple",
    mode: "Dark",
    primary: "#966fd6",
    surface: "#1e1e1e",
  },
  {
    label: "Bootstrap 4 light blue",
    value: "bootstrap4-light-blue",
    mode: "Light",
    primary: "#007bff",
    surface: "#ffffff",
  },
  {
    label: "Bootstrap 4 light purple",
    value: "bootstrap4-light-purple",
    mode: "Light",
    primary: "#883cae",
    surface: "#ffffff",
  },
  {
    label: "Bootstrap 4 dark blue",
    value: "bootstrap4-dark-blue",
    mode: "Dark",
    primary: "#8dd0ff",
    surface: "#2a323d",
  },
  {
    label: "Bootstrap 4 dark purple",
    value: "bootstrap4-dark-purple",
    mode: "Dark",
    primary: "#c298d8",
    surface: "#2a323d",
  },
  // The kit themes (#459): each changes shape, density, type and elevation, not only color.
  {
    label: "Haven light",
    value: "anywhere-haven-light",
    mode: "Light",
    primary: "#0f766e",
    surface: "#ffffff",
    family: "haven",
    description: "Soft modern: generous spacing, round corners, filled fields, soft elevation.",
  },
  {
    label: "Haven dark",
    value: "anywhere-haven-dark",
    mode: "Dark",
    primary: "#2dd4bf",
    surface: "#151b1a",
    family: "haven",
    description: "Soft modern: generous spacing, round corners, filled fields, soft elevation.",
  },
  {
    label: "Ledger light",
    value: "anywhere-ledger-light",
    mode: "Light",
    primary: "#1d4ed8",
    surface: "#ffffff",
    family: "ledger",
    description: "Compact corporate: dense rows, 14px type, tight corners, quiet elevation.",
  },
  {
    label: "Ledger dark",
    value: "anywhere-ledger-dark",
    mode: "Dark",
    primary: "#60a5fa",
    surface: "#111827",
    family: "ledger",
    description: "Compact corporate: dense rows, 14px type, tight corners, quiet elevation.",
  },
  {
    label: "Poster light",
    value: "anywhere-poster-light",
    mode: "Light",
    primary: "#2f3cd8",
    surface: "#fffdf8",
    family: "poster",
    description: "Bold editorial: square corners, 2px rules, a display face, hard offset shadows.",
  },
  {
    label: "Poster dark",
    value: "anywhere-poster-dark",
    mode: "Dark",
    primary: "#8f9bff",
    surface: "#14120f",
    family: "poster",
    description: "Bold editorial: square corners, 2px rules, a display face, hard offset shadows.",
  },
  {
    label: "Atelier light",
    value: "anywhere-atelier-light",
    mode: "Light",
    primary: "#7a4f2a",
    surface: "#fffdfa",
    family: "atelier",
    description: "Elegant minimal: airy spacing, underlined fields, serif titles, faint elevation.",
  },
  {
    label: "Atelier dark",
    value: "anywhere-atelier-dark",
    mode: "Dark",
    primary: "#d9a86c",
    surface: "#1a1713",
    family: "atelier",
    description: "Elegant minimal: airy spacing, underlined fields, serif titles, faint elevation.",
  },
];

export const currentThemeValue = () =>
  typeof document === "undefined"
    ? ""
    : document.documentElement.getAttribute("data-theme") || "";

export const PRIMARY_COLORS = [
  { label: "Violet", value: "#8f00ff" },
  { label: "Indigo", value: "#4f46e5" },
  { label: "Blue", value: "#2563eb" },
  { label: "Sky", value: "#0ea5e9" },
  { label: "Cyan", value: "#06b6d4" },
  { label: "Teal", value: "#0d9488" },
  { label: "Emerald", value: "#10b981" },
  { label: "Green", value: "#16a34a" },
  { label: "Lime", value: "#65a30d" },
  { label: "Amber", value: "#d97706" },
  { label: "Yellow", value: "#eab308" },
  { label: "Orange", value: "#ea580c" },
  { label: "Rose", value: "#e11d48" },
  { label: "Pink", value: "#db2777" },
  { label: "Fuchsia", value: "#c026d3" },
];

export const STYLE_PRESETS = [
  { id: "default", label: "Default" },
  { id: "compact", label: "Compact" },
  { id: "editorial", label: "Editorial" },
];

export const THEME_FAMILIES = [
  { id: "violet", label: "Violet", light: "", dark: "anywhere-default-dark-violet" },
  { id: "purple", label: "Purple", light: "anywhere-default-light-purple", dark: "anywhere-default-dark-purple" },
  { id: "blue", label: "Bootstrap blue", light: "bootstrap4-light-blue", dark: "bootstrap4-dark-blue" },
  { id: "purple-bs", label: "Bootstrap purple", light: "bootstrap4-light-purple", dark: "bootstrap4-dark-purple" },
  { id: "haven", label: "Haven", light: "anywhere-haven-light", dark: "anywhere-haven-dark", description: "Soft modern: generous spacing, round corners, filled fields, soft elevation." },
  { id: "ledger", label: "Ledger", light: "anywhere-ledger-light", dark: "anywhere-ledger-dark", description: "Compact corporate: dense rows, 14px type, tight corners, quiet elevation." },
  { id: "poster", label: "Poster", light: "anywhere-poster-light", dark: "anywhere-poster-dark", description: "Bold editorial: square corners, 2px rules, a display face, hard offset shadows." },
  { id: "atelier", label: "Atelier", light: "anywhere-atelier-light", dark: "anywhere-atelier-dark", description: "Elegant minimal: airy spacing, underlined fields, serif titles, faint elevation." },
];

export const SURFACE_PRESETS = [
  { id: "default", label: "Theme" },
  { id: "neutral", label: "Neutral", hue: 0, saturation: 0 },
  { id: "slate", label: "Slate", hue: 215, saturation: 16 },
  { id: "warm", label: "Warm", hue: 32, saturation: 16 },
];

export const DESIGN_PRESETS = [
  { id: "default", label: "Default" },
  { id: "material", label: "Material" },
  { id: "sharp", label: "Sharp" },
  { id: "soft", label: "Soft" },
];
