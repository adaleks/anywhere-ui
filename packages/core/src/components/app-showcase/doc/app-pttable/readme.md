# app-pttable



<!-- Auto Generated Below -->


## Overview

Reference table for a component's Pass Through sections.

## Properties

| Property           | Attribute | Description | Type          | Default     |
| ------------------ | --------- | ----------- | ------------- | ----------- |
| `sections`         | --        |             | `PtSection[]` | `[]`        |
| `tag` _(required)_ | `tag`     |             | `string`      | `undefined` |


## Dependencies

### Used by

 - [app-doc](../app-doc)

### Depends on

- [app-code](../app-code)

### Graph
```mermaid
graph TD;
  app-pttable --> app-code
  app-code --> any-button
  any-button --> any-badge
  any-button --> any-ripple-effect
  app-doc --> app-pttable
  style app-pttable fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
