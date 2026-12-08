# app-pttable



<!-- Auto Generated Below -->


## Overview

Reference table for a component's Pass Through sections.

## Properties

| Property           | Attribute | Description | Type          | Default     |
| ------------------ | --------- | ----------- | ------------- | ----------- |
| `demo`             | `demo`    |             | `any`         | `null`      |
| `sections`         | --        |             | `PtSection[]` | `[]`        |
| `tag` _(required)_ | `tag`     |             | `string`      | `undefined` |


## Dependencies

### Used by

 - [app-doc](../app-doc)

### Depends on

- [app-pt-demo](../app-pt-demo)

### Graph
```mermaid
graph TD;
  app-pttable --> app-pt-demo
  app-pt-demo --> app-code
  app-code --> any-button
  any-button --> any-badge
  any-button --> any-ripple-effect
  app-doc --> app-pttable
  style app-pttable fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
