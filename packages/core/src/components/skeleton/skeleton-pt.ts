import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnySkeletonPassThroughOptions extends PTOptions {
  root?: PTSection;
  shape?: PTSection;
}
