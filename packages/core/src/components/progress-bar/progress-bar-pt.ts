import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyProgressBarPassThroughOptions extends PTOptions {
  root?: PTSection;
  track?: PTSection;
  value?: PTSection;
  label?: PTSection;
}
