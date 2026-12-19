# app-device-preview



<!-- Auto Generated Below -->


## Overview

Showcase device preview: renders a showcase route in embed mode
(`?embed=1`) inside an iframe in a neutral phone or tablet frame, so media
queries and `deviceMode="auto"` really resolve against the device size. The
frame simulates the safe-area insets through `--anySafeArea*`; the theme
follows the showcase live (localStorage).

## Properties

| Property  | Attribute | Description                                         | Type     | Default     |
| --------- | --------- | --------------------------------------------------- | -------- | ----------- |
| `path`    | `path`    | Showcase route to preview, for example `/dropdown`. | `string` | `"/mobile"` |
| `section` | `section` | Id of the section to scroll to inside the preview.  | `string` | `undefined` |


----------------------------------------------

*Built with love by **AdaleksTech!***
