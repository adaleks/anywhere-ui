# confirm-dialog-controlled



<!-- Auto Generated Below -->


## Properties

| Property    | Attribute    | Description | Type     | Default     |
| ----------- | ------------ | ----------- | -------- | ----------- |
| `textId`    | `text-id`    |             | `string` | `undefined` |
| `textTitle` | `text-title` |             | `string` | `undefined` |


## Dependencies

### Depends on

- [app-docsectiontext](../../../doc/app-docsectiontext)
- [any-button](../../../../button)
- [any-confirm-dialog](../../../../confirm-dialog)
- [app-code](../../../doc/app-code)

### Graph
```mermaid
graph TD;
  confirm-dialog-controlled --> app-docsectiontext
  confirm-dialog-controlled --> any-button
  confirm-dialog-controlled --> any-confirm-dialog
  confirm-dialog-controlled --> app-code
  any-button --> any-badge
  any-button --> any-ripple-effect
  any-confirm-dialog --> any-dialog
  any-confirm-dialog --> any-button
  any-dialog --> any-overlay
  app-code --> any-button
  style confirm-dialog-controlled fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
