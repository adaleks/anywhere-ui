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
];

export const currentThemeValue = () =>
  typeof document === "undefined"
    ? ""
    : document.documentElement.getAttribute("data-theme") || "";
