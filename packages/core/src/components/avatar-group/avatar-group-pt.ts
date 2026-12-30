import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyAvatarGroupPassThroughOptions extends PTOptions {
  /** The group element. */
  root?: PTSection;
  /** The "+N" avatar that stands for the avatars beyond `max`. */
  overflow?: PTSection;
}
