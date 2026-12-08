# app-pt-demo



<!-- Auto Generated Below -->


## Overview

Generic live Pass Through demo: component preview + section list with
part highlighting.

## Properties

| Property           | Attribute | Description | Type                                                                                                        | Default     |
| ------------------ | --------- | ----------- | ----------------------------------------------------------------------------------------------------------- | ----------- |
| `demo`             | --        |             | `{ html?: string; selector?: string; props?: Record<string, any>; setup?: (target: HTMLElement) => void; }` | `null`      |
| `sections`         | --        |             | `PtSection[]`                                                                                               | `[]`        |
| `tag` _(required)_ | `tag`     |             | `string`                                                                                                    | `undefined` |


## Dependencies

### Used by

 - [app-pttable](../app-pttable)

### Depends on

- [app-code](../app-code)

### Graph
```mermaid
graph TD;
  app-pt-demo --> app-code
  app-code --> any-button
  any-button --> any-badge
  any-button --> any-ripple-effect
  app-pttable --> app-pt-demo
  style app-pt-demo fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
