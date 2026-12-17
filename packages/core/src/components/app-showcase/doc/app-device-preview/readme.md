# app-device-preview



<!-- Auto Generated Below -->


## Overview

Showcase device preview: renders a showcase route in embed mode
(`?embed=1`) inside an iframe in a neutral phone or tablet frame, so media
queries and `deviceMode="auto"` really resolve against the device size. The
frame simulates the safe-area insets through `--anySafeArea*`; the theme
follows the showcase live (localStorage).

## Properties

| Property  | Attribute | Description                                         | Type     | Default     |
| --------- | --------- | --------------------------------------------------- | -------- | ----------- |
| `path`    | `path`    | Showcase route to preview, for example `/dropdown`. | `string` | `"/mobile"` |
| `section` | `section` | Id of the section to scroll to inside the preview.  | `string` | `undefined` |


## Dependencies

### Used by

 - [app-doc](../app-doc)

### Depends on

- [any-select-button](../../../select-button)
- [any-button](../../../button)

### Graph
```mermaid
graph TD;
  app-device-preview --> any-select-button
  app-device-preview --> any-button
  any-select-button --> any-toggle-button
  any-button --> any-badge
  any-button --> any-ripple-effect
  app-doc --> app-device-preview
  style app-device-preview fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
