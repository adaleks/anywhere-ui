# data-table-resize



<!-- Auto Generated Below -->


## Properties

| Property    | Attribute    | Description | Type     | Default     |
| ----------- | ------------ | ----------- | -------- | ----------- |
| `textId`    | `text-id`    |             | `string` | `undefined` |
| `textTitle` | `text-title` |             | `string` | `undefined` |


## Dependencies

### Depends on

- [app-docsectiontext](../../../doc/app-docsectiontext)
- [any-select-button](../../../../select-button)
- [any-data-table](../../../../data-table)
- [app-code](../../../doc/app-code)

### Graph
```mermaid
graph TD;
  data-table-resize --> app-docsectiontext
  data-table-resize --> any-select-button
  data-table-resize --> any-data-table
  data-table-resize --> app-code
  any-select-button --> any-toggle-button
  any-data-table --> any-input-number
  any-data-table --> any-input-text
  any-data-table --> any-date-picker
  any-data-table --> any-listbox
  any-data-table --> any-button
  any-data-table --> any-dropdown
  any-data-table --> any-chip
  any-data-table --> any-checkbox
  any-data-table --> any-skeleton
  any-data-table --> any-paginator
  any-input-number --> any-input-text
  any-input-number --> any-button
  any-button --> any-badge
  any-button --> any-ripple-effect
  any-date-picker --> any-overlay
  any-listbox --> any-checkbox
  any-listbox --> any-ripple-effect
  any-listbox --> any-input-text
  any-listbox --> any-virtual-scroller
  any-dropdown --> any-overlay
  any-dropdown --> any-listbox
  app-code --> any-button
  style data-table-resize fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
