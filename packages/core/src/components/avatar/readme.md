# any-avatar



<!-- Auto Generated Below -->


## Overview

Avatar represents a person or an entity with an image, initials or an
icon, in that order of precedence. An image that fails to load falls back
to the label or the icon and emits `aOnImageError`.

The avatar is one image for assistive technology: it is named by
`ariaLabel`, then by the shown image's `imageAlt`, then by the label;
without a name it is decorative and hidden from assistive technology. It
never takes the focus.

Its size is `--avatarSize` (2rem, 3rem for `large`, 4rem for `xlarge`; set
it on the element, in CSS or through `anyStyle`), its colors
`--avatarBg` and `--avatarColor`. A badge sits on its corner through the
`badge` slot. Several avatars overlap in an `any-avatar-group`.

In mobile mode (`deviceMode`) the normal avatar is larger, for list rows on
a phone.

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                                | Type                              | Default     |
| ---------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the avatar.                                                                                                                                                                                                | `any`                             | `null`      |
| `ariaLabel`      | `aria-label`  | Accessible name of the avatar, such as the person's full name. Wins over `imageAlt` and `label`.                                                                                                                           | `string`                          | `null`      |
| `deviceMode`     | `device-mode` | Presentation: `mobile` makes the normal avatar larger, `desktop` keeps the compact one and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined` |
| `externalStyles` | --            | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                          | `AnywhereStyle[]`                 | `null`      |
| `icon`           | `icon`        | Iconify icon shown without an image or a label, for example `fa-solid:user`.                                                                                                                                               | `string`                          | `null`      |
| `image`          | `image`       | URL of the image. It wins over `label` and `icon` while it loads.                                                                                                                                                          | `string`                          | `null`      |
| `imageAlt`       | `image-alt`   | Alternative text of the image, which also names the avatar while the image shows.                                                                                                                                          | `string`                          | `null`      |
| `label`          | `label`       | Text of the avatar, usually initials such as `JD`. Shown without an image or when the image fails.                                                                                                                         | `string`                          | `null`      |
| `pt`             | --            | Pass Through options for the avatar sections.                                                                                                                                                                              | `AnyAvatarPassThroughOptions`     | `null`      |
| `shape`          | `shape`       | Shape of the avatar: `square` (rounded corners) or `circle`.                                                                                                                                                               | `"circle" \| "square"`            | `"square"`  |
| `size`           | `size`        | Size of the avatar: `normal` (2rem), `large` (3rem) or `xlarge` (4rem).                                                                                                                                                    | `"large" \| "normal" \| "xlarge"` | `"normal"`  |
| `styleClass`     | `style-class` | Style class of the avatar.                                                                                                                                                                                                 | `string`                          | `null`      |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                    | `boolean`                         | `undefined` |


## Events

| Event           | Description                                                                    | Type                                 |
| --------------- | ------------------------------------------------------------------------------ | ------------------------------------ |
| `aOnImageError` | Emitted when the image fails to load; the avatar then shows its label or icon. | `CustomEvent<AvatarImageErrorEvent>` |


## Slots

| Slot      | Description                                                  |
| --------- | ------------------------------------------------------------ |
| `"badge"` | A badge (`any-badge`) shown on the top corner of the avatar. |


## Shadow Parts

| Part      | Description                              |
| --------- | ---------------------------------------- |
| `"badge"` | The corner that holds the slotted badge. |
| `"icon"`  | The icon.                                |
| `"image"` | The image.                               |
| `"label"` | The label (initials).                    |
| `"root"`  | The avatar element.                      |


## CSS Custom Properties

| Name                | Description                                                                     |
| ------------------- | ------------------------------------------------------------------------------- |
| `--avatarBg`        | Background of the avatar behind the label or the icon.                          |
| `--avatarColor`     | Color of the label and the icon.                                                |
| `--avatarRadius`    | Corner radius of a square avatar.                                               |
| `--avatarRingColor` | Color of the ring around the avatar.                                            |
| `--avatarRingWidth` | Width of the ring around the avatar (an avatar group sets it).                  |
| `--avatarSize`      | Width and height of the avatar; the label is 40% of it and the icon half of it. |


## Dependencies

### Used by

 - [any-avatar-group](../avatar-group)

### Graph
```mermaid
graph TD;
  any-avatar-group --> any-avatar
  style any-avatar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
