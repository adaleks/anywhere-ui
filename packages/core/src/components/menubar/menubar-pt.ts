import type { AnyMenuPassThroughOptions } from "../menu/menu-pt";

import type { PTSection } from "../../utils/pt";

/**
 * Menubar uses the menu sections; the root list is horizontal. In mobile mode
 * the menu button and the sheet sections apply.
 */
export interface AnyMenubarPassThroughOptions
  extends AnyMenuPassThroughOptions {
  /** Mobile: the button that opens the menu sheet. */
  menuButton?: PTSection;
  /** Mobile: the dimmed layer behind the sheet. */
  backdrop?: PTSection;
  /** Mobile: the bottom sheet surface. */
  sheet?: PTSection;
  /** Mobile: the sheet's drag handle. */
  sheetHandle?: PTSection;
  /** Mobile: the sheet header with the title and the close button. */
  sheetHeader?: PTSection;
  /** Mobile: the scrollable sheet content with the menu. */
  sheetContent?: PTSection;
}
