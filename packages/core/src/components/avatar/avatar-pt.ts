import type { PTOptions, PTSection } from "../../utils/pt";

export interface AnyAvatarPassThroughOptions extends PTOptions {
  /** The avatar element. */
  root?: PTSection;
  /** The image. */
  image?: PTSection;
  /** The label (initials). */
  label?: PTSection;
  /** The icon. */
  icon?: PTSection;
  /** The corner that holds the slotted badge. */
  badge?: PTSection;
}
