# any-confirm-dialog



<!-- Auto Generated Below -->


## Properties

| Property         | Attribute      | Description                                                                                                                                                                                                                                                                     | Type                              | Default           |
| ---------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------------- |
| `acceptLabel`    | `accept-label` |                                                                                                                                                                                                                                                                                 | `string`                          | `"Accept"`        |
| `deviceMode`     | `device-mode`  | Desktop or mobile presentation: `mobile` opens the confirmation as a bottom sheet with full-width actions, `desktop` as the centered dialog and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`       |
| `externalStyles` | --             |                                                                                                                                                                                                                                                                                 | `AnywhereStyle[]`                 | `null`            |
| `header`         | `header`       |                                                                                                                                                                                                                                                                                 | `string`                          | `"Confirm"`       |
| `message`        | `message`      |                                                                                                                                                                                                                                                                                 | `string`                          | `"Are you sure?"` |
| `pt`             | `pt`           |                                                                                                                                                                                                                                                                                 | `any`                             | `null`            |
| `rejectLabel`    | `reject-label` |                                                                                                                                                                                                                                                                                 | `string`                          | `"Cancel"`        |
| `severity`       | `severity`     |                                                                                                                                                                                                                                                                                 | `"danger" \| "primary"`           | `"primary"`       |
| `unstyled`       | `unstyled`     |                                                                                                                                                                                                                                                                                 | `boolean`                         | `undefined`       |
| `visible`        | `visible`      |                                                                                                                                                                                                                                                                                 | `boolean`                         | `false`           |


## Events

| Event           | Description | Type                   |
| --------------- | ----------- | ---------------------- |
| `accept`        |             | `CustomEvent<void>`    |
| `reject`        |             | `CustomEvent<void>`    |
| `visibleChange` |             | `CustomEvent<boolean>` |


## Dependencies

### Used by

 - [confirm-dialog-basic](../app-showcase/pages/confirm-dialog/confirm-dialog-basic)
 - [confirm-dialog-controlled](../app-showcase/pages/confirm-dialog/confirm-dialog-controlled)
 - [confirm-dialog-danger](../app-showcase/pages/confirm-dialog/confirm-dialog-danger)
 - [confirm-dialog-labels](../app-showcase/pages/confirm-dialog/confirm-dialog-labels)
 - [confirm-dialog-mobile](../app-showcase/pages/confirm-dialog/confirm-dialog-mobile)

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
  confirm-dialog-basic --> any-confirm-dialog
  confirm-dialog-controlled --> any-confirm-dialog
  confirm-dialog-danger --> any-confirm-dialog
  confirm-dialog-labels --> any-confirm-dialog
  confirm-dialog-mobile --> any-confirm-dialog
  style any-confirm-dialog fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
