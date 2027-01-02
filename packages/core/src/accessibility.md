# Accessibility contract

This document defines the keyboard, focus and ARIA behaviour of the
application-shell components added in 0.7.0.

## Dialog / Drawer

| Aspect | Contract |
| --- | --- |
| Role | `dialog` with `aria-modal="true"` when `modal` |
| Name | `aria-label`, `aria-labelledby`, or the `header` prop |
| Initial focus | first focusable element (or the panel) |
| Focus trap | Tab and Shift+Tab cycle inside the panel |
| Focus restore | the previously active element is focused on close |
| Keyboard | Escape closes when `closeOnEscape` |
| Pointer | outside pointer closes when `dismissableMask` |
| Scroll | body scroll locked while modal + `blockScroll` |
| Motion | animations are disabled under `prefers-reduced-motion` |

## Tooltip

| Aspect | Contract |
| --- | --- |
| Role | `tooltip` |
| Trigger | hover, focus, or explicit `show()` |
| Relationship | `aria-describedby` is set on the trigger while visible |
| Keyboard | Escape hides the tooltip |
| Motion | no animation dependency |

## Popover

| Aspect | Contract |
| --- | --- |
| Role | `dialog` |
| Trigger | `aria-haspopup="dialog"`, `aria-controls`, `aria-expanded` |
| Keyboard | Enter/Space toggles; Escape closes when `closeOnEscape` |
| Pointer | outside pointer closes when `dismissable` |
| Focus | focus remains on the trigger; interactive content is reachable with Tab |

## Menu / Menubar / ContextMenu

| Aspect | Contract |
| --- | --- |
| Roles | `menu`, `menuitem`, `separator` |
| Submenus | `aria-haspopup="menu"`, `aria-expanded` |
| Keyboard | ArrowUp/Down moves, ArrowRight opens, ArrowLeft closes, Home/End, Enter/Space selects, Escape closes |
| ContextMenu | right click or Shift+F10; viewport-clamped panel |
| Mobile Menu | a submenu replaces the list in place (drill-down); its list is named by the submenu label and starts with a back item (`backLabel`: label); ArrowRight opens, ArrowLeft and Escape return to the parent level and focus the item that opened it |
| Mobile Menubar | a menu button (`aria-haspopup="dialog"`, `aria-expanded`, named by `header`) opens the items in a bottom sheet (`dialog`); the first item takes the focus and the button gets it back on close |
| Mobile ContextMenu | a long press (or a right click, Shift+F10 or the context menu key) opens the items in a bottom action sheet (`dialog`, named by `header`); the long press never activates the element under the finger, the first item takes the focus and submenus drill down as in the mobile Menu |
| Focus | the selected item remains in the roving focus order |
| Disabled | `disabled` and `aria-disabled` on items |

## TabView

| Aspect | Contract |
| --- | --- |
| Roles | `tablist`; each tab is `tab` with `aria-selected`, a disabled tab has `aria-disabled` |
| Focus | the tab list is one tab stop (roving `tabindex`): the active tab, or the first enabled one |
| Keyboard | Arrow Left/Right move to the previous/next enabled tab and open it (wrapping), Home/End to the first/last; Enter and Space open the focused tab |
| Mobile | touch-sized tabs; the tab list scrolls sideways and keeps the active tab in view; with `swipeable` a sideways swipe on the panels opens the next or previous tab, vertical scrolling is never blocked |

## Breadcrumb

| Aspect | Contract |
| --- | --- |
| Navigation | `nav` with `aria-label` (default `Breadcrumb`) |
| Structure | ordered list; the current item has `aria-current="page"` |
| Keyboard | native links; non-link items use `role="link"` and Enter/Space |
| Mobile | one line; with more than three items the middle ones collapse into a button (`aria-haspopup="dialog"`, `aria-expanded`, named by `overflowLabel`) that lists them in a bottom sheet with focus inside; touch-sized links |

## Accordion

| Aspect | Contract |
| --- | --- |
| Headers | `button` with `aria-expanded` and `aria-controls`; a disabled panel (or accordion) disables its header |
| Content | `region` labelled by its header; a closed panel's content is `inert` and hidden |
| Keyboard | Tab between headers; Enter and Space toggle; Arrow Up/Down move to the previous/next enabled header (wrapping), Home/End to the first/last |
| Motion | panels open and close with a height animation, none under `prefers-reduced-motion` |
| Mobile | touch-sized headers and toggle icon; pressed feedback instead of a hover state |

## Toast

| Aspect | Contract |
| --- | --- |
| Region | `role="region"`, `aria-label="Notifications"`, `aria-live="polite"` |
| Message | `role="status"`; errors use `role="alert"` |
| Close | labelled close button, reachable with Tab and activated with Enter or Space; a message with `closable: false` has none and cannot be swiped away |
| Motion | animation and the swipe's slide disabled under `prefers-reduced-motion` |
| Mobile | full-width messages at the top or bottom edge, clear of the safe areas; a touch-sized close button; a sideways swipe dismisses a message, vertical drags still scroll the page; a finger on a message holds its `life`; at most `mobileStackLimit` messages are shown at once |

## Message

| Aspect | Contract |
| --- | --- |
| Announcement | `error` and `warning` use `role="alert"` (read at once); the other severities `role="status"` (read politely); a message that appears with `visible` is announced as it is inserted |
| Close | the close button (`closable`) is named by `closeAriaLabel` or the `close` translation ("Close"), reachable with Tab and activated with Enter or Space |
| Timing | `life` closes a message on its own, but waits while the pointer or the focus is on it (WCAG 2.2.1); a message without `life` stays until it is closed |
| Contrast | every severity keeps 4.5:1 text contrast in the shipped light and dark themes; the icon is decorative (`aria-hidden`) |
| Mobile | larger text and padding; a 44px touch-sized close button |

## Chip / Badge / Tag

| Aspect | Contract |
| --- | --- |
| Chip remove | `role="button"` named "Remove" plus the label (or `removeAriaLabel`); Enter, Space, Backspace and Delete remove it; a disabled chip's button is not focusable and does nothing |
| Badge dot | a dot with a value is `role="img"` named by the value |
| Mobile | larger text (Chip, Tag) and badge size from the mobile tokens; the chip's remove button has a 44px touch area that does not make the chip bigger |

## ProgressSpinner

| Aspect | Contract |
| --- | --- |
| Role | `role="progressbar"` with `aria-busy="true"` and no value (the progress is unknown); named by `ariaLabel` or the `loading` translation ("Loading"); the SVG is decorative (`aria-hidden`) |
| Focus | never focusable: Tab passes it by; announce the result (an `aria-live` region around the content) when the work ends |
| Contrast | the arc keeps 3:1 against the card in the shipped light and dark themes (WCAG 1.4.11) |
| Motion | under `prefers-reduced-motion` the arc keeps its length and the spinner turns 2.5 times slower |
| Mobile | a 3rem spinner instead of 2.5rem; a size the app sets with `--progressSpinnerSize` wins |

## Divider

| Aspect | Contract |
| --- | --- |
| Role | `role="separator"` with `aria-orientation` (`horizontal` or `vertical`); the children of a separator are presentational, so a divider with content is named by `ariaLabel` or else by the text of its content |
| Focus | never focusable: it separates, it does nothing |
| Direction | `align="left"` is the start of the line (the right side in a right-to-left page) |
| Contrast | the line is the theme's border color, a decorative boundary; the content is the muted text color |
| Mobile | 1.25rem around it instead of 1rem and 15px content; `--dividerSpacing` set by the app wins |

## Card

| Aspect | Contract |
| --- | --- |
| Role | none: a card is a visual container and adds no role or landmark; slot a heading (`<h3 slot="title">`) to put its title in the page's outline, or wrap the card in an `<article>` when it is a self-contained item |
| Focus | never focusable itself; the slotted content keeps its own focus order and keyboard behavior |
| Empty sections | a section without content (media, title, subtitle, content, footer) is not rendered, so no empty box is announced or drawn |
| Media | the slotted image carries its own `alt`; a decorative one has `alt=""` |
| Contrast | the background is `--any-content-bg`, the text `--any-text` and `--any-text-emphasis`, the subtitle `--any-text-muted`, in light and dark themes |
| Mobile | 1rem of padding instead of 1.25rem and the 16px mobile text; buttons in the footer follow the card into mobile mode and reach the 44px touch target |

## Panel

| Aspect | Contract |
| --- | --- |
| Toggle | with `toggleable`, a native `<button>` at the end of the header with `aria-expanded` and `aria-controls` (the content), as Accordion's headers; named by the title (`aria-labelledby`), or by `toggleAriaLabel` / the `toggle` translation without a title |
| Content | a `region` named by the title while the panel is toggleable; collapsed content is `inert` (out of the tab order and the accessibility tree) |
| Keyboard | Tab reaches the header actions, then the toggle button; Enter and Space toggle; nothing else of the panel takes the focus |
| Disabled | `disabled` disables the toggle button and `toggle()`; the content stays usable |
| Motion | the height animates over 200ms (`--panelDuration`) and not at all with reduced motion |
| Mobile | a roomier header and a 44px toggle button with pressed feedback instead of a hover state |

## Fieldset

| Aspect | Contract |
| --- | --- |
| Role | a native `<fieldset>` (`group`) named by its `<legend>` |
| Toggle | with `toggleable`, the legend holds a native `<button>` with `aria-expanded` and `aria-controls`, named by the legend text; collapsed content is `inert` |
| Keyboard | Tab reaches the legend button, Enter and Space toggle |
| Disabled | the `<fieldset>` is in the shadow root, so it does not disable the slotted controls: disable them one by one |
| Motion | the height animates over 200ms (`--fieldsetDuration`) and not at all with reduced motion |
| Mobile | a 44px legend button with pressed feedback; the controls inside follow the fieldset into mobile mode |

## Toolbar

| Aspect | Contract |
| --- | --- |
| Role | `role="toolbar"` named by `ariaLabel`; name every toolbar when a page has more than one. An empty toolbar is not rendered |
| Keyboard | every control keeps its own Tab stop; Left and Right (reversed in a right-to-left page), Home and End also move the focus between the toolbar's controls in their Tab order, wrapping at the ends. A control that uses those keys itself (a text field, a select, a slider, a radio group, a control that handles the key) keeps them |
| Disabled | disabled and hidden controls are skipped by the arrow keys, as by Tab |
| Overflow | never wider than its container: the groups and controls wrap onto more rows, or with `overflow="scroll"` one row scrolls inside the toolbar and the focused control scrolls into view |
| Contrast | the background is `--any-content-bg` with 4% of `--any-text`, the text `--any-text`, in light and dark themes |
| Mobile | the controls inside follow the toolbar into mobile mode and reach the 44px touch target, with more room between them |

## Splitter

| Aspect | Contract |
| --- | --- |
| Role | every gutter is a `role="separator"` with `aria-orientation`, `aria-controls` (the panel before it) and that panel's size in percent as `aria-valuenow` / `aria-valuemin` / `aria-valuemax`; its name is the panel's `gutterAriaLabel` or the `resizePanel` translation ("Resize panel 1") |
| Keyboard | a gutter is a Tab stop between the contents of its two panels; the arrow keys along the splitter move it by `step` percent (Left and Right are reversed in a right-to-left page), Home and End to its limits, Escape gives up a drag |
| Disabled | the gutters leave the tab order, are marked `aria-disabled` and cannot be dragged |
| Focus | a drag focuses its gutter, so the arrow keys work next; the focused gutter takes the primary color and an outline |
| Motion | only the gutter's color fades, and not with reduced motion |
| Mobile | panels side by side stack without gutters (`mobileLayout="stack"`); a gutter that stays is 12px thick and reaches the 44px touch target |

## Avatar / AvatarGroup

| Aspect | Contract |
| --- | --- |
| Role | one `role="img"` named by `ariaLabel`, then the shown image's `imageAlt`, then the label; the image, label and icon inside are hidden from assistive technology (no second announcement). Without a name the avatar is decorative (`aria-hidden`) |
| Badge | the slotted badge stays outside the image role, so its own text is read; say what it means in the avatar's name ("Mila Novak, 4 unread messages") |
| Fallback | an image that fails gives way to the label or the icon, and the name stays (`aOnImageError` tells the page) |
| Group | `role="group"` named by `ariaLabel`; with `max` the hidden avatars are `display: none` (out of the accessibility tree) and the "+N" avatar is named by the `moreItems` translation ("3 more") |
| Focus | never focusable: put a link or a button around an avatar that does something |
| Mobile | a normal avatar is 2.5rem instead of 2rem; a size the app sets with `--avatarSize` wins |

## ProgressBar / Skeleton / RippleEffect

| Aspect | Contract |
| --- | --- |
| ProgressBar | `role="progressbar"` with `aria-valuemin`/`aria-valuemax` and, when determinate, `aria-valuenow`; named by `label` (default "Progress") |
| Motion | under `prefers-reduced-motion` the progress transition, the animated stripes and the indeterminate bar stop; Skeleton follows it with `respectReducedMotion`; the ripple is short press feedback and keeps playing (turn it off with the `rippleEffect: false` config) |
| RippleEffect | decoration only (`pointer-events: none`); a touch ripples after a short rest or at once on a quick tap, never during a scroll, and never delays the click; the ink takes the element's text color (`--rippleColor` overrides it), so it shows on filled, text and outlined surfaces in light and dark |
| Mobile | a thicker progress track and larger text; mobile `text` skeleton lines match the 16px text; the ripple ink stays under a resting finger |

## Tree / VirtualScroller

| Aspect | Contract |
| --- | --- |
| Tree roles | `role="tree"` with `treeitem` nodes (`aria-expanded` on a node with children, `aria-selected`, `aria-disabled`) and `group` children |
| Tree keyboard | the toggle (named "Expand"/"Collapse") and the label are buttons: Tab reaches them, Enter and Space expand and select; a node checkbox is named "Select" plus the label |
| Disabled | a disabled node or tree does not expand, collapse or select from a tap, a click or the keyboard |
| VirtualScroller | rows are rendered from the item template; the template carries the roles and names a row needs |
| Mobile | touch-sized tree rows, toggles and checkboxes with a compact indentation (320px fits six levels); the virtual list scrolls with momentum, does not chain its scroll into the page and keeps every row at least `--anyTouchTarget` tall |

## Paginator

| Aspect | Contract |
| --- | --- |
| Navigation | `role="navigation"` named "Pagination"; every button has an `aria-label`, the current page link `aria-current="page"` |
| Disabled | `disabled` disables every control; previous/first and next/last are disabled on the first and the last page |
| Mobile | previous and next are touch-sized; the page status (`pageStatusTemplate`) is a polite live region; the rows-per-page button (`aria-haspopup="dialog"`, `aria-expanded`, named "`rowsPerPageLabel`: N") opens a bottom sheet with a single-select listbox that takes the focus and returns it to the button when it closes |

## DataTable

| Aspect | Contract |
| --- | --- |
| Structure | a native table (`role="grid"` with `cellNavigation`); sortable headers expose `aria-sort`, selectable rows `aria-selected`, expanders `aria-expanded` and an "Expand/Collapse <row>" name; row checkboxes are named after the row |
| Keyboard | Arrow Up/Down move between rows, Enter/Space select (or expand), Arrow Right/Left expand and collapse; the row editor and drag handle are buttons with names |
| Mobile (`mobileLayout="stack"`) | the rows render as cards; the table keeps explicit `table`/`rowgroup`/`row`/`cell` roles because its CSS display changes, and every value carries its column header as a visible label; the hidden header row is replaced by a "Select all" checkbox bar (multiple selection); every control is touch-sized and the paginator is the compact mobile bar |
| Mobile sheets | sorting, filters and the column chooser open in a bottom sheet (`role="dialog"`, named after its title) from buttons with `aria-haspopup="dialog"` and `aria-expanded`; the Sort and Filter buttons of the stack layout name the current sort and the number of active filters; the sheet focuses its list, the filter's value input or the first column checkbox, swaps its content in place (filter list → one filter) and returns the focus to its button when it closes |
| Mobile (`mobileLayout="scroll"`) | the table keeps its header and semantics, scrolls sideways inside its container and pins its first data column (with the expander or drag handle before it) |

## TreeTable

| Aspect | Contract |
| --- | --- |
| Roles | `role="treegrid"` (`aria-multiselectable` for `multiple` and `checkbox`, `aria-busy` while `loading`, `aria-disabled` while disabled); rows have `aria-level`, `aria-posinset`, `aria-setsize`, `aria-expanded` on a parent, `aria-selected` with a `selectionMode` and `aria-busy` while lazy children load; sortable headers carry `aria-sort` |
| Keyboard | one tab stop on the rows (the last focused row keeps it): Up and Down move, Home and End jump to the first and last row, Right expands a parent and then moves to its first child, Left collapses and then moves to the parent, Enter expands or collapses a parent and selects a leaf, Space selects; the toggles and checkboxes inside the rows are not tab stops, the sort buttons and filter inputs in the header are |
| Names | a toggle is named "Expand"/"Collapse" plus the row's name (its expander column), a row checkbox "Select" plus the name, a filter input "Filter" plus the column header |
| Disabled | a disabled table does not expand, collapse, sort, filter or select from a tap, a click, the keyboard or `expandAll()`/`collapseAll()`, and its rows take no focus; a disabled node cannot be selected (its row has no `aria-selected`, its checkbox is disabled) but still expands, so its row is not `aria-disabled` |
| Mobile | touch-sized rows, toggles and checkboxes with a compact indentation; the table scrolls sideways inside its container instead of the page |

## AutoComplete

| Aspect | Contract |
| --- | --- |
| Roles | the input is a `combobox` (`aria-autocomplete="list"`, `aria-expanded`, `aria-controls` naming the suggestions); the suggestions are a `listbox` (`aria-multiselectable` with `multiple`) |
| Keyboard | Arrow Up/Down move through the suggestions, Enter chooses (with `allowCustom` it commits the typed text), Escape closes |
| Multiple | the chips are a horizontal `listbox` named `<header or placeholder>: selected`, each chip an `option`; Arrow Left (from the start of the query) and Arrow Right move through them and the input names the active one with `aria-activedescendant`; Backspace or Delete removes it, Backspace in an empty query removes the last one; a chip's remove button is named `Remove <label>`; a chosen suggestion has `aria-selected="true"` and choosing it again removes it |
| Dropdown | the button (`aria-haspopup`, `aria-expanded`, named by `dropdownLabel`) stays out of the tab order and keeps the focus in the input; Arrow Down on the input opens the list from the keyboard |
| Mobile | the field (`aria-haspopup="dialog"`) opens a full-screen search (`dialog`, named by `header`) whose input takes the focus; with `multiple` the chips stay above the suggestions, a pick does not close the search, Done (`doneLabel`) does, and the focus returns to the field |
| Disabled | `disabled` and `readonly` block opening, choosing, the clear button, the dropdown button and removing chips |

## Labels and icons of form fields

InputText, InputNumber, InputTextarea, Password, InputMask, AutoComplete, DatePicker, Dropdown and
MultiSelect share one label and one pair of slots inside the box.

| Aspect | Contract |
| --- | --- |
| Label | `label` renders a native `<label>` in the field's own shadow root that names its control, floating or not (the Dropdown's `combobox` by `aria-labelledby`); it replaces the placeholder as the accessible name, and a DatePicker's `ariaLabel` still wins when the page sets it. A click on a label above the field focuses the field and opens nothing |
| Floating label | `floatLabel` only moves the label: it stays the same element with the same text. It rests in the empty field and hides the placeholder, and leaves on focus, with a value, with an open panel and for the browser's autofill; under `prefers-reduced-motion` it fades in at its new place instead of sliding, and `floatLabelAnimation="none"` moves it at once |
| Icons | content of `fieldStart` and `fieldEnd` lets a click through to the field, so mark a decorative icon `aria-hidden="true"`; a `button`, `a`, `any-button`, `role="button"` or element with `tabindex` keeps its click and its Tab stop and needs a name of its own |

## Password

| Aspect | Contract |
| --- | --- |
| Field | a native `<input type="password">` (`type="text"` while shown) in the shadow root; a `<label for>` outside points to the host's `id` and gives the input its name; `aria-invalid` and `aria-describedby` (the helper text, and the strength text while it shows); `autocomplete` tells password managers `current-password` or `new-password` |
| Show/hide button | an `any-button` toggle with `aria-pressed`, `aria-controls` naming the input and the `showPassword` translation as its name (`toggleLabel`); a click keeps the focus in the field, Tab reaches it and Space or Enter toggles it |
| Strength | the text (prompt, weak, medium, strong) is a polite live region; the panel opens while the field or its button has the focus, Escape closes it and typing opens it again; in mobile mode it shows inline under the field |
| Disabled | `disabled` blocks typing, the button, the strength panel and `setFocus()`; `readonly` keeps the button and shows no strength |

## InputMask

| Aspect | Contract |
| --- | --- |
| Field | a native `<input type="text">` in the shadow root; a `<label for>` outside points to the host's `id` and gives the input its name; `aria-invalid` and `aria-describedby` (the helper text); `autocomplete` passes through (`tel`, `bday`, `cc-number`) |
| Typing | the field types the literals itself and leaves out characters that do not fit; Backspace and Delete over a literal remove the character before or after it; a paste keeps what fits; an input method (IME) composes freely and the result is fitted when it ends; the browser's undo is turned off, because it would restore texts the mask drew |
| Keyboard | an all-digit mask sets `inputmode="numeric"` (the number pad on phones), any other `text`; no spelling or capital fix-ups |
| Validation | `required` without a value reports `valueMissing` and an incomplete value `patternMismatch` to the form, with the browser's own messages, so the host matches `:invalid` and blocks the submit |
| Disabled | `disabled` blocks typing, paste and `setFocus()` and leaves the value out of the form; `readonly` submits it and keeps it unchanged |

## InputOtp

| Aspect | Contract |
| --- | --- |
| Group | `role="group"` around the cells, named by a `<label for>` that points to the host (which also focuses the first empty cell) or `pt.root["aria-label"]`; every cell is a native input named by its position (`otpCharacter` translation, "Character 1 of 6", or `cellLabel`) with `aria-invalid` and `aria-describedby` (the helper text) |
| Keyboard | typing moves to the next cell and Backspace back (removing the character, the ones after it move back); Delete removes the cell's character; Left and Right (mirrored right-to-left), Home and End move between the filled cells and the first empty one; Enter submits the form |
| Input | a paste, an autofill or the code a phone offers from a text message (`autocomplete="one-time-code"` on the first cell) fills every cell; an input method composes in its cell and the result is taken when it ends; `integerOnly` sets `inputmode="numeric"`; `mask` makes the cells password fields |
| Validation | `required` without a code reports `valueMissing` and a shorter code `patternMismatch` to the form, with the browser's own messages |
| Disabled | `disabled` blocks every cell, typing and `setFocus()` and leaves the code out of the form; `readonly` keeps the cells focusable and the code unchanged |

## Rating

| Aspect | Contract |
| --- | --- |
| Group | `role="radiogroup"` around the stars, named by a `<label for>` that points to the host or `pt.root["aria-label"]`, with `aria-required`, `aria-invalid`, `aria-disabled`, `aria-readonly` and `aria-describedby` (the helper text); every star is a `role="radio"` named by its value (`ratingStar` translation, "3 of 5 stars", or `starLabel`), `aria-checked` on the score; the icons are `aria-hidden` |
| Keyboard | Tab reaches the group once (the selected star, or the first: a roving tab stop); Right and Up raise the score, Left and Down lower it (Left and Right mirrored right-to-left), stopping at the first and the last star; Home and End pick them, a digit picks that star, Space and Enter pick the focused one; with `cancel` Backspace, Delete and 0 clear the score |
| Pointer | a click or a tap picks a star (with `cancel` the current star clears it); a hovering mouse previews the score, a tap does not leave a preview behind; in mobile mode every star is a 44px target |
| Validation | `required` without a score reports `valueMissing` to the form, with the browser's own message |
| Disabled | `disabled` blocks clicks, keys, `setFocus()` and the tab stop and leaves the score out of the form; `readonly` keeps the stars focusable and the score unchanged |

## Consumer responsibilities

- Provide meaningful `aria-label`/`aria-labelledby` when content is custom.
- Do not hide a focused overlay with `display:none` before focus is restored.
- Keep interactive popover content reachable by Tab; the popover is not a
  modal and does not trap focus.
- Use `ToastManager` only with one mounted `<any-toast>` renderer.
- RTL is supported through logical CSS (left/right positions map to the
  document direction where possible); verify custom themes visually.
