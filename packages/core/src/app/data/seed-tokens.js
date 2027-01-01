// The public seed tokens (#388), shown on the Theming page and checked against the
// themes by `npm run audit:tokens`. Every theme sets them (src/themes); the component
// tokens and the older names derive from them in src/themes/anywhere.tokens.scss.
const PRIMARY_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const SURFACE_STEPS = [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

const primaryStep = (step) => {
  if (step === 500) return "The brand color: filled buttons, checked boxes, selection, links.";
  if (step === 600) return "Hover state of primary surfaces.";
  if (step === 700) return "Active (pressed) state of primary surfaces.";
  return step < 500 ? "Lighter tint, mixed from 500 with white." : "Darker shade, derived from 500.";
};

export const SEED_GROUPS = [
  {
    id: "primary",
    title: "Primary",
    palette: true,
    description:
      "A theme sets 500 (and usually 600 and 700); the other steps are derived from 500, so one color is enough for a custom brand.",
    legend: "500 is the brand color, 600 hover, 700 active; contrast is the text on it",
    tokens: [
      ...PRIMARY_STEPS.map((step) => ({ name: `--any-primary-${step}`, description: primaryStep(step), swatch: true })),
      { name: "--any-primary-contrast", description: "Text and icons on a primary background.", swatch: true },
    ],
  },
  {
    id: "surface",
    title: "Surface",
    palette: true,
    description:
      "The neutral scale from the page background (0) to the strongest foreground (950), in light and dark themes alike.",
    legend: "0 is the page and field background, 950 the strongest foreground",
    tokens: SURFACE_STEPS.map((step) => ({
      name: `--any-surface-${step}`,
      description: step === 0 ? "Page and field background." : step === 950 ? "The strongest step; light themes derive it from 900." : `Neutral step ${step}.`,
      swatch: true,
    })),
  },
  {
    id: "content",
    title: "Text, borders and backgrounds",
    description: "What most components read for their body, chrome and form fields.",
    tokens: [
      { name: "--any-text", description: "Body text of the components.", swatch: true },
      { name: "--any-text-emphasis", description: "Headings and emphasized text.", swatch: true },
      { name: "--any-text-muted", description: "Secondary text: placeholders, helper text, icons.", swatch: true },
      { name: "--any-border", description: "Borders and dividers between surfaces.", swatch: true },
      { name: "--any-content-bg", description: "Cards, panels, overlays and menus.", swatch: true },
      { name: "--any-field-bg", description: "Background of inputs, selects and pickers.", swatch: true },
      { name: "--any-field-border", description: "Border color of inputs, selects and pickers.", swatch: true },
    ],
  },
  {
    id: "state",
    title: "State",
    description: "Selection, focus and validation.",
    tokens: [
      { name: "--any-highlight-bg", description: "Selected options, rows, days and nodes.", swatch: true },
      { name: "--any-highlight-text", description: "Text on a selected item.", swatch: true },
      { name: "--any-focus-color", description: "Focus ring and focused field border; derived from primary 500.", swatch: true },
      { name: "--any-error", description: "Invalid fields and error text.", swatch: true },
    ],
  },
  {
    id: "shape",
    title: "Shape and type",
    description:
      "Corners, fonts and sizes. A theme changes its character here, not only its colors: the named themes Haven, Ledger, Poster and Atelier differ mostly in these.",
    tokens: [
      { name: "--any-radius", description: "Corner radius of buttons, list items and small surfaces." },
      { name: "--any-radius-lg", description: "Corner radius of containers: cards, panels, fieldsets, dialogs, drawers, toolbars. Twice --any-radius unless a theme sets it." },
      { name: "--any-field-radius", description: "Corner radius of inputs, selects and pickers; follows --any-radius unless a theme sets it (0 for underlined fields, \"10px 10px 0 0\" for filled ones)." },
      { name: "--any-font-family", description: "Font family of every component." },
      { name: "--any-font-family-heading", description: "Font of titles, legends and headers (Card, Panel, Fieldset, Dialog, Drawer, Accordion, Toast); the body font unless a theme sets it." },
      { name: "--any-font-weight-heading", description: "Weight of those titles; without it each component keeps its own (600 or 700)." },
      { name: "--any-font-size", description: "Base font size of the components (1rem). Mobile mode raises it to 16px at least." },
    ],
  },
  {
    id: "structure",
    title: "Density, borders and elevation",
    description:
      "How much room and depth the components have. Without a shadow seed each component keeps its own elevation.",
    tokens: [
      { name: "--any-density", description: "Spacing multiplier of fields, buttons, list items, menus, tables, trees and containers: 0.8 compact, 1 normal, 1.2 comfortable." },
      { name: "--any-border-width", description: "Border width of containers, dividers, buttons and fields." },
      { name: "--any-field-border-width", description: "Border width of inputs, selects and pickers: \"0 0 1px\" draws underlined fields, \"0 0 2px\" with a tinted --any-field-bg filled ones." },
      { name: "--any-shadow-1", description: "Raised surfaces: cards and raised buttons." },
      { name: "--any-shadow-2", description: "Anchored overlays: dropdown panels, menus, popovers and tooltips." },
      { name: "--any-shadow-3", description: "Modal surfaces: dialogs, drawers and toasts." },
    ],
  },
];

export const SEED_TOKENS = SEED_GROUPS.flatMap((group) => group.tokens);
