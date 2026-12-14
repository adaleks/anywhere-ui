# any-accordion-panel



<!-- Auto Generated Below -->


## Properties

| Property         | Attribute     | Description | Type                             | Default     |
| ---------------- | ------------- | ----------- | -------------------------------- | ----------- |
| `anyStyle`       | `any-style`   |             | `any`                            | `null`      |
| `disabled`       | `disabled`    |             | `boolean`                        | `false`     |
| `externalStyles` | --            |             | `AnywhereStyle[]`                | `null`      |
| `header`         | `header`      |             | `string`                         | `""`        |
| `pt`             | --            |             | `AnyAccordionPassThroughOptions` | `null`      |
| `selected`       | `selected`    |             | `boolean`                        | `false`     |
| `styleClass`     | `style-class` |             | `string`                         | `null`      |
| `unstyled`       | `unstyled`    |             | `boolean`                        | `undefined` |


## Events

| Event       | Description | Type                                   |
| ----------- | ----------- | -------------------------------------- |
| `aOnToggle` |             | `CustomEvent<{ panel: HTMLElement; }>` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


## Shadow Parts

| Part           | Description |
| -------------- | ----------- |
| `"content"`    |             |
| `"header"`     |             |
| `"panel"`      |             |
| `"title"`      |             |
| `"toggleIcon"` |             |


## Dependencies

### Used by

 - [accordion-basic](../app-showcase/pages/accordion/accordion-basic)
 - [accordion-collapsible](../app-showcase/pages/accordion/accordion-collapsible)
 - [accordion-disabled](../app-showcase/pages/accordion/accordion-disabled)
 - [accordion-multiple](../app-showcase/pages/accordion/accordion-multiple)

### Graph
```mermaid
graph TD;
  accordion-basic --> any-accordion-panel
  accordion-collapsible --> any-accordion-panel
  accordion-disabled --> any-accordion-panel
  accordion-multiple --> any-accordion-panel
  style any-accordion-panel fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
