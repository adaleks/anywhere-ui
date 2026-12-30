# any-progress-spinner



<!-- Auto Generated Below -->


## Overview

ProgressSpinner is an indeterminate loading indicator: a rotating arc on a
faint ring, for work whose length is unknown. Use ProgressBar when the
progress can be measured.

Its root is a `role="progressbar"` element with `aria-busy="true"`, named
by `ariaLabel` or the `loading` translation ("Loading"). Its size is
`--progressSpinnerSize` (2.5rem; set it on the element, in CSS or through
`anyStyle`) and its color `--progressSpinnerColor` (the primary color). Under `prefers-reduced-motion` the arc keeps its length and
turns slowly.

In mobile mode (`deviceMode`) the spinner is larger.

## Properties

| Property            | Attribute            | Description                                                                                                                                                                                                 | Type                                   | Default     |
| ------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ----------- |
| `animationDuration` | `animation-duration` | Duration of one turn of the arc, a CSS time such as `2s` or `1500ms`.                                                                                                                                       | `string`                               | `"2s"`      |
| `anyStyle`          | `any-style`          | Inline style of the spinner.                                                                                                                                                                                | `any`                                  | `null`      |
| `ariaLabel`         | `aria-label`         | Accessible label of the spinner. Defaults to the `loading` translation ("Loading").                                                                                                                         | `string`                               | `null`      |
| `deviceMode`        | `device-mode`        | Presentation: `mobile` uses a larger spinner, `desktop` the compact one and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`      | `undefined` |
| `externalStyles`    | --                   | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                           | `AnywhereStyle[]`                      | `null`      |
| `pt`                | --                   | Pass Through options for the spinner sections.                                                                                                                                                              | `AnyProgressSpinnerPassThroughOptions` | `null`      |
| `strokeWidth`       | `stroke-width`       | Thickness of the ring in units of the spinner's 48×48 view box, from 0.5 to 20.                                                                                                                             | `number`                               | `4`         |
| `styleClass`        | `style-class`        | Style class of the spinner.                                                                                                                                                                                 | `string`                               | `null`      |
| `unstyled`          | `unstyled`           | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                     | `boolean`                              | `undefined` |


## Shadow Parts

| Part       | Description                             |
| ---------- | --------------------------------------- |
| `"circle"` | The moving arc.                         |
| `"root"`   | The spinner, the `progressbar` element. |
| `"svg"`    | The rotating SVG.                       |
| `"track"`  | The faint full ring behind the arc.     |


## CSS Custom Properties

| Name                          | Description                             |
| ----------------------------- | --------------------------------------- |
| `--progressSpinnerColor`      | Color of the moving arc.                |
| `--progressSpinnerSize`       | Width and height of the spinner.        |
| `--progressSpinnerTrackColor` | Color of the faint ring behind the arc. |


----------------------------------------------

*Built with love by **AdaleksTech!***
