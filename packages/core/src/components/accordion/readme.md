# any-accordion-panel



<!-- Auto Generated Below -->


## Overview

A panel of `any-accordion`: a header button that toggles the panel and its
content. Without its own `pt`, `unstyled` or `deviceMode` it uses the
accordion's, and the accordion's `disabled` disables it too.

## Properties

| Property         | Attribute     | Description                                                                                                                                         | Type                              | Default     |
| ---------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the panel.                                                                                                                          | `any`                             | `null`      |
| `deviceMode`     | `device-mode` | Desktop or mobile presentation of the header (touch-sized in `mobile`). Inherits the accordion's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined` |
| `disabled`       | `disabled`    | Disables the panel: its header cannot be focused or toggled.                                                                                        | `boolean`                         | `false`     |
| `externalStyles` | --            | External styles adopted into this component's shadow root.                                                                                          | `AnywhereStyle[]`                 | `null`      |
| `header`         | `header`      | Title shown in the header button.                                                                                                                   | `string`                          | `""`        |
| `pt`             | --            | Pass Through options for the panel sections. Falls back to the accordion's `pt`.                                                                    | `AnyAccordionPassThroughOptions`  | `null`      |
| `selected`       | `selected`    | Whether the panel is open. The accordion sets it from `activeIndex`.                                                                                | `boolean`                         | `false`     |
| `styleClass`     | `style-class` | Style class of the panel.                                                                                                                           | `string`                          | `null`      |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the accordion's `unstyled`, then the global `unstyled` config.                                            | `boolean`                         | `undefined` |


## Events

| Event       | Description                                                                    | Type                                   |
| ----------- | ------------------------------------------------------------------------------ | -------------------------------------- |
| `aOnToggle` | Emitted when the header is activated; the accordion opens or closes the panel. | `CustomEvent<{ panel: HTMLElement; }>` |


## Slots

| Slot | Description        |
| ---- | ------------------ |
|      | The panel content. |


## Shadow Parts

| Part           | Description           |
| -------------- | --------------------- |
| `"content"`    | The panel content.    |
| `"header"`     | The header button.    |
| `"panel"`      | The panel wrapper.    |
| `"root"`       | The host element.     |
| `"title"`      | The header title.     |
| `"toggleIcon"` | The expand indicator. |


----------------------------------------------

*Built with love by **AdaleksTech!***
