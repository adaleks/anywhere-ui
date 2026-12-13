import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyTreePassThroughOptions extends PTOptions {
  root?: PTSection;
  tree?: PTSection;
  node?: PTSection;
  nodeContent?: PTSection;
  toggle?: PTSection;
  label?: PTSection;
  checkbox?: PTSection;
  group?: PTSection;
  loading?: PTSection;
}
