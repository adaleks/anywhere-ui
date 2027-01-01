import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyFieldsetPassThroughOptions extends PTOptions {
  /** The native `<fieldset>` element. */
  root?: PTSection;
  /** The native `<legend>` element. */
  legend?: PTSection;
  /** The button in the legend that collapses and expands the fieldset (`toggleable`). */
  toggleButton?: PTSection;
  /** The chevron in the toggle button. */
  toggleIcon?: PTSection;
  /** The legend text (the `legend` prop or slot). */
  legendLabel?: PTSection;
  /** The content (the default slot). */
  content?: PTSection;
}
