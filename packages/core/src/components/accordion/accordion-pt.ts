import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyAccordionPassThroughOptions extends PTOptions {
  root?: PTSection;
  panel?: PTSection;
  header?: PTSection;
  title?: PTSection;
  toggleIcon?: PTSection;
  content?: PTSection;
}
