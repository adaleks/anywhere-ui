import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyPanelPassThroughOptions extends PTOptions {
  /** The panel element. */
  root?: PTSection;
  /** The header with the title, the icons and the toggle button. */
  header?: PTSection;
  /** The title (the `header` prop or slot). */
  title?: PTSection;
  /** The header actions (the `icons` slot). */
  icons?: PTSection;
  /** The button that collapses and expands the panel (`toggleable`). */
  toggleButton?: PTSection;
  /** The chevron in the toggle button. */
  toggleIcon?: PTSection;
  /** The content (the default slot). */
  content?: PTSection;
  /** The footer (the `footer` slot), collapsed with the content. */
  footer?: PTSection;
}
