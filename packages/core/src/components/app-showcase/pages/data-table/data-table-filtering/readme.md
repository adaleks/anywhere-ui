# data-table-filtering



<!-- Auto Generated Below -->


## Properties

| Property    | Attribute    | Description | Type     | Default     |
| ----------- | ------------ | ----------- | -------- | ----------- |
| `textId`    | `text-id`    |             | `string` | `undefined` |
| `textTitle` | `text-title` |             | `string` | `undefined` |


## Dependencies

### Depends on

- [app-docsectiontext](../../../doc/app-docsectiontext)
- [any-input-text](../../../../input-text)
- [any-data-table](../../../../data-table)
- [app-code](../../../doc/app-code)

### Graph
```mermaid
graph TD;
  data-table-filtering --> app-docsectiontext
  data-table-filtering --> any-input-text
  data-table-filtering --> any-data-table
  data-table-filtering --> app-code
  any-data-table --> any-input-text
  any-data-table --> any-checkbox
  any-data-table --> any-paginator
  app-code --> any-button
  any-button --> any-badge
  any-button --> any-ripple-effect
  style data-table-filtering fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
