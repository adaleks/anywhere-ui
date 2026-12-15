# any-overlay



<!-- Auto Generated Below -->


## Properties

| Property        | Attribute        | Description                                          | Type      | Default          |
| --------------- | ---------------- | ---------------------------------------------------- | --------- | ---------------- |
| `autoZIndex`    | `auto-z-index`   | Whether to automatically manage layering             | `boolean` | `true`           |
| `baseZIndex`    | `base-z-index`   | Base zIndex value to use in layering                 | `string`  | `"0"`            |
| `hideAnimation` | `hide-animation` | Transition options for the hide animation.           | `string`  | `"fadeScaleOut"` |
| `showAnimation` | `show-animation` | Keyframe name for the show animation.                | `string`  | `"fadeScaleIn"`  |
| `target`        | `target`         | The target element to attach the dropdown to.        | `any`     | `undefined`      |
| `visible`       | `visible`        | Whether the dropdown is currently visible or hidden. | `boolean` | `false`          |


## Events

| Event          | Description                                                              | Type               |
| -------------- | ------------------------------------------------------------------------ | ------------------ |
| `aOnHide`      | Callback to invoke when the dropdown overlay becomes hidden.             | `CustomEvent<any>` |
| `aOnHideStart` | Callback to invoke when the dropdown overlay is about to become hidden.  | `CustomEvent<any>` |
| `aOnShow`      | Callback to invoke when the dropdown overlay becomes visible.            | `CustomEvent<any>` |
| `aOnShowStart` | Callback to invoke when the dropdown overlay is about to become visible. | `CustomEvent<any>` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


## Dependencies

### Used by

 - [any-autocomplete](../autocomplete)
 - [any-date-picker](../date-picker)
 - [any-dropdown](../dropdown)
 - [any-multiselect](../multiselect)

### Graph
```mermaid
graph TD;
  any-autocomplete --> any-overlay
  any-date-picker --> any-overlay
  any-dropdown --> any-overlay
  any-multiselect --> any-overlay
  style any-overlay fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
