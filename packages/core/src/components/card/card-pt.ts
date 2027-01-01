import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyCardPassThroughOptions extends PTOptions {
  /** The card element. */
  root?: PTSection;
  /** The media area above the body (the `header` slot), such as an image. */
  header?: PTSection;
  /** The padded area that holds the caption, the content and the footer. */
  body?: PTSection;
  /** The title and the subtitle. */
  caption?: PTSection;
  /** The title (the `header` prop or the `title` slot). */
  title?: PTSection;
  /** The subtitle (the `subtitle` prop or slot). */
  subtitle?: PTSection;
  /** The main content (the default slot). */
  content?: PTSection;
  /** The footer (the `footer` slot), such as actions. */
  footer?: PTSection;
}
