# any-avatar-group



<!-- Auto Generated Below -->


## Overview

AvatarGroup overlaps its `any-avatar` children, each with a ring in the
page's background color, for a set of people such as the members of a
project.

With `max` it shows that many avatars and stands for the rest with a "+N"
avatar that takes the size and shape of the first one and is named by the
`moreItems` translation ("3 more"). The hidden avatars stay in the page
(they are hidden by the group's own styles, so server rendering and
frameworks keep their children).

The root is a `role="group"` named by `ariaLabel`. The overlap is
`--avatarGroupOverlap`, a share of each avatar's size (0.3).

In mobile mode (`deviceMode`) the avatars of the group, which inherit it,
and the "+N" avatar use the mobile size.

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                                                              | Type                               | Default     |
| ---------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the group.                                                                                                                                                                                                                               | `any`                              | `null`      |
| `ariaLabel`      | `aria-label`  | Accessible name of the group, such as "Project members".                                                                                                                                                                                                 | `string`                           | `null`      |
| `deviceMode`     | `device-mode` | Presentation: `mobile` gives the avatars of the group and the "+N" avatar the mobile size, `desktop` the compact one and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`  | `undefined` |
| `externalStyles` | --            | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                        | `AnywhereStyle[]`                  | `null`      |
| `max`            | `max`         | How many avatars to show; the rest are hidden and counted by a "+N" avatar. All show when not set.                                                                                                                                                       | `number`                           | `null`      |
| `pt`             | --            | Pass Through options for the group sections.                                                                                                                                                                                                             | `AnyAvatarGroupPassThroughOptions` | `null`      |
| `styleClass`     | `style-class` | Style class of the group.                                                                                                                                                                                                                                | `string`                           | `null`      |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                  | `boolean`                          | `undefined` |


## Slots

| Slot | Description                             |
| ---- | --------------------------------------- |
|      | The `any-avatar` elements of the group. |


## Shadow Parts

| Part         | Description                                               |
| ------------ | --------------------------------------------------------- |
| `"overflow"` | The "+N" avatar that stands for the avatars beyond `max`. |
| `"root"`     | The group element.                                        |


## CSS Custom Properties

| Name                     | Description                                                                    |
| ------------------------ | ------------------------------------------------------------------------------ |
| `--avatarGroupOverlap`   | How far each avatar overlaps the one before it, as a share of its size.        |
| `--avatarGroupRingColor` | Color of the ring, the background behind the group.                            |
| `--avatarGroupRingWidth` | Width of the ring around each avatar, which separates the overlapping avatars. |


## Dependencies

### Depends on

- [any-avatar](../avatar)

### Graph
```mermaid
graph TD;
  any-avatar-group --> any-avatar
  style any-avatar-group fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
