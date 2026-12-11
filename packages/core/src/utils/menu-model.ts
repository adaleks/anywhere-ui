/**
 * Shared menu model used by Menu, Menubar, Breadcrumb and ContextMenu.
 */
export interface MenuItem {
  /** Visible label. */
  label?: string;
  /** Optional icon class or Iconify key. */
  icon?: string;
  /** Navigation URL. The component emits a select event and leaves navigation to the app. */
  url?: string;
  /** Link target when the app handles `url`. */
  target?: string;
  /** Prevents interaction with the item. */
  disabled?: boolean;
  /** Renders a separator instead of an item. */
  separator?: boolean;
  /** Hides the item. */
  visible?: boolean;
  /** Nested items; submenus are supported by Menu, Menubar and ContextMenu. */
  items?: MenuItem[];
  /** Called after the item is selected. */
  command?: (event: MenuItemCommandEvent) => void;
}

export interface MenuItemCommandEvent {
  originalEvent: Event;
  item: MenuItem;
}

export const visibleMenuItems = (items: MenuItem[] = []): MenuItem[] =>
  items.filter((item) => item && item.visible !== false);

export const isMenuSeparator = (item: MenuItem): boolean =>
  !!item?.separator;

export const hasSubmenu = (item: MenuItem): boolean =>
  Array.isArray(item?.items) && item.items.length > 0;
