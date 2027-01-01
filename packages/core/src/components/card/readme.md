# any-card



<!-- Auto Generated Below -->


## Overview

Card is a content container: an optional media area on top (the `header`
slot, such as an image), then a body with a title and a subtitle, the
content and a footer for actions.

The title and the subtitle come from the `header` and `subtitle` props as
plain text, or from the `title` and `subtitle` slots, which win over the
props. A section without content is not shown, so a card with only content
is a padded panel. Card adds no roles: slot a heading (`<h3 slot="title">`)
to put the title in the page's outline, and the content keeps its own
focus order and keyboard behavior.

The look follows the tokens: `--cardBg`, `--cardColor`, `--cardTitleColor`,
`--cardSubtitleColor`, `--cardBorder`, `--cardRadius`, `--cardShadow` and
`--cardPadding`. In mobile mode (`deviceMode`) the card
keeps more of a narrow screen for its content (`--cardPadding` is 1rem) and
its text follows the larger mobile font size.

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                                                                                   | Type                              | Default     |
| ---------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the card.                                                                                                                                                                                                                                                     | `any`                             | `null`      |
| `deviceMode`     | `device-mode` | Presentation: `mobile` gives the content more of a narrow screen (less padding) and uses the mobile text size, `desktop` the regular card and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined` |
| `externalStyles` | --            | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                                             | `AnywhereStyle[]`                 | `null`      |
| `header`         | `header`      | Title of the card as plain text. The `title` slot replaces it.                                                                                                                                                                                                                | `string`                          | `null`      |
| `pt`             | --            | Pass Through options for the card sections.                                                                                                                                                                                                                                   | `AnyCardPassThroughOptions`       | `null`      |
| `styleClass`     | `style-class` | Style class of the card.                                                                                                                                                                                                                                                      | `string`                          | `null`      |
| `subtitle`       | `subtitle`    | Subtitle of the card as plain text, shown under the title. The `subtitle` slot replaces it.                                                                                                                                                                                   | `string`                          | `null`      |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                       | `boolean`                         | `undefined` |


## Slots

| Slot         | Description                                                 |
| ------------ | ----------------------------------------------------------- |
|              | The content of the card.                                    |
| `"footer"`   | The footer, such as buttons.                                |
| `"header"`   | Media shown above the body, edge to edge, such as an image. |
| `"subtitle"` | The subtitle; replaces the `subtitle` prop.                 |
| `"title"`    | The title; replaces the `header` prop.                      |


## Shadow Parts

| Part         | Description                                                         |
| ------------ | ------------------------------------------------------------------- |
| `"body"`     | The padded area that holds the caption, the content and the footer. |
| `"caption"`  | The title and the subtitle.                                         |
| `"content"`  | The main content (the default slot).                                |
| `"footer"`   | The footer (the `footer` slot).                                     |
| `"header"`   | The media area above the body (the `header` slot).                  |
| `"root"`     | The card element.                                                   |
| `"subtitle"` | The subtitle.                                                       |
| `"title"`    | The title.                                                          |


## CSS Custom Properties

| Name                     | Description                                                         |
| ------------------------ | ------------------------------------------------------------------- |
| `--cardBg`               | Background of the card.                                             |
| `--cardBorder`           | Border of the card.                                                 |
| `--cardColor`            | Color of the content text.                                          |
| `--cardGap`              | Room between the caption, the content and the footer.               |
| `--cardPadding`          | Padding of the body around the caption, the content and the footer. |
| `--cardRadius`           | Corner radius of the card (the media in the header follows it).     |
| `--cardShadow`           | Shadow under the card.                                              |
| `--cardSubtitleColor`    | Color of the subtitle.                                              |
| `--cardSubtitleFontSize` | Font size of the subtitle.                                          |
| `--cardTitleColor`       | Color of the title.                                                 |
| `--cardTitleFontSize`    | Font size of the title.                                             |


----------------------------------------------

*Built with love by **AdaleksTech!***
