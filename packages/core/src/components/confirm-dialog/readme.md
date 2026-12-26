# any-confirm-dialog



<!-- Auto Generated Below -->


## Overview

ConfirmDialog asks the user to confirm or cancel an action in a modal dialog with an accept
and a reject button. In mobile mode (`deviceMode`) it opens as a bottom sheet with
full-width actions.

## Properties

| Property         | Attribute      | Description                                                                                                                                                                                                                                                                     | Type                              | Default           |
| ---------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------------- |
| `acceptLabel`    | `accept-label` | Label of the accept button.                                                                                                                                                                                                                                                     | `string`                          | `"Accept"`        |
| `anyStyle`       | `any-style`    | Inline style of the dialog panel.                                                                                                                                                                                                                                               | `any`                             | `null`            |
| `deviceMode`     | `device-mode`  | Desktop or mobile presentation: `mobile` opens the confirmation as a bottom sheet with full-width actions, `desktop` as the centered dialog and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`       |
| `externalStyles` | --             | Extra stylesheets applied inside the shadow root.                                                                                                                                                                                                                               | `AnywhereStyle[]`                 | `null`            |
| `header`         | `header`       | Title of the confirmation.                                                                                                                                                                                                                                                      | `string`                          | `"Confirm"`       |
| `message`        | `message`      | Question shown to the user.                                                                                                                                                                                                                                                     | `string`                          | `"Are you sure?"` |
| `pt`             | `pt`           | Pass Through options of the confirmation sections.                                                                                                                                                                                                                              | `any`                             | `null`            |
| `rejectLabel`    | `reject-label` | Label of the reject button.                                                                                                                                                                                                                                                     | `string`                          | `"Cancel"`        |
| `severity`       | `severity`     | `danger` styles the accept button as a destructive action.                                                                                                                                                                                                                      | `"danger" \| "primary"`           | `"primary"`       |
| `styleClass`     | `style-class`  | Style class of the dialog panel.                                                                                                                                                                                                                                                | `string`                          | `null`            |
| `unstyled`       | `unstyled`     | Removes the component styles so they can be supplied from outside.                                                                                                                                                                                                              | `boolean`                         | `undefined`       |
| `visible`        | `visible`      | Shows the confirmation; set back to false when it closes.                                                                                                                                                                                                                       | `boolean`                         | `false`           |


## Events

| Event           | Description                                                                                                                                                           | Type                   |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `accept`        | <span style="color:red">**[DEPRECATED]**</span> Use `aOnAccept`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnAccept`, emitted with it until 1.0.0. | `CustomEvent<void>`    |
| `aOnAccept`     | Emitted when the user clicks the accept button.                                                                                                                       | `CustomEvent<void>`    |
| `aOnReject`     | Emitted when the user clicks the reject button.                                                                                                                       | `CustomEvent<void>`    |
| `reject`        | <span style="color:red">**[DEPRECATED]**</span> Use `aOnReject`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnReject`, emitted with it until 1.0.0. | `CustomEvent<void>`    |
| `visibleChange` | Emitted with `false` when the confirmation closes: accept, reject, Escape, the backdrop or a swipe.                                                                   | `CustomEvent<boolean>` |


## Shadow Parts

| Part        | Description          |
| ----------- | -------------------- |
| `"actions"` | Footer actions.      |
| `"root"`    | Confirm dialog host. |


## Dependencies

### Depends on

- [any-dialog](../dialog)
- [any-button](../button)

### Graph
```mermaid
graph TD;
  any-confirm-dialog --> any-dialog
  any-confirm-dialog --> any-button
  any-dialog --> any-overlay
  any-button --> any-badge
  any-button --> any-ripple-effect
  style any-confirm-dialog fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
