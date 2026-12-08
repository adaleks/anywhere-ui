# any-tab-view



<!-- Auto Generated Below -->


## Properties

| Property         | Attribute      | Description                                                             | Type                           | Default     |
| ---------------- | -------------- | ----------------------------------------------------------------------- | ------------------------------ | ----------- |
| `activeIndex`    | `active-index` | Index of the active tab to change selected tab programmatically.        | `number`                       | `0`         |
| `anyStyle`       | `any-style`    | Inline style of the component.                                          | `any`                          | `null`      |
| `externalStyles` | --             | External styles adopted into this component's shadow root.              | `AnywhereStyle[]`              | `null`      |
| `pt`             | --             | Pass Through options for the tab view sections.                         | `AnyTabViewPassThroughOptions` | `null`      |
| `styleClass`     | `style-class`  | Style class of the component.                                           | `string`                       | `null`      |
| `unstyled`       | `unstyled`     | Removes the default styles. Falls back to the global `unstyled` config. | `boolean`                      | `undefined` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


## Dependencies

### Used by

 - [tab-view-basic](../app-showcase/pages/tab-view/tab-view-basic)
 - [tab-view-disabled](../app-showcase/pages/tab-view/tab-view-disabled)
 - [tab-view-programmatic](../app-showcase/pages/tab-view/tab-view-programmatic)

### Depends on

- [any-ripple-effect](../ripple-effect)

### Graph
```mermaid
graph TD;
  any-tab-view --> any-ripple-effect
  tab-view-basic --> any-tab-view
  tab-view-disabled --> any-tab-view
  tab-view-programmatic --> any-tab-view
  style any-tab-view fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
