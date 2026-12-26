# any-tree



<!-- Auto Generated Below -->


## Overview

Tree shows hierarchical data: nodes expand and collapse, and can be
selected one at a time, several at a time, or with checkboxes.

In mobile mode (`deviceMode`) the rows, toggles and checkboxes are
touch-sized, the indentation is compact so deep levels still fit a 320px
screen, and a pressed row gets feedback instead of a hover state.

## Properties

| Property         | Attribute        | Description                                                                                                                                                                                                                                                     | Type                              | Default      |
| ---------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------ |
| `anyStyle`       | `any-style`      | Inline style of the host.                                                                                                                                                                                                                                       | `any`                             | `null`       |
| `checkbox`       | `checkbox`       | Shows a checkbox per node that selects it.                                                                                                                                                                                                                      | `boolean`                         | `false`      |
| `deviceMode`     | `device-mode`    | Presentation: `mobile` uses touch-sized rows, toggles and checkboxes with a compact indentation, `desktop` the compact rows and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`  |
| `disabled`       | `disabled`       | Disables the whole tree: nothing expands, collapses or gets selected.                                                                                                                                                                                           | `boolean`                         | `false`      |
| `emptyMessage`   | `empty-message`  | Text shown when there are no nodes.                                                                                                                                                                                                                             | `string`                          | `"No nodes"` |
| `expandedKeys`   | --               | Keys (`key`, or `label` without one) of the expanded nodes.                                                                                                                                                                                                     | `any[]`                           | `[]`         |
| `externalStyles` | --               | External styles adopted into this component's shadow root.                                                                                                                                                                                                      | `AnywhereStyle[]`                 | `null`       |
| `nodes`          | --               | The nodes to show; a node's `children` are shown when it is expanded.                                                                                                                                                                                           | `TreeNode[]`                      | `[]`         |
| `pt`             | --               | Pass Through options for the tree sections.                                                                                                                                                                                                                     | `AnyTreePassThroughOptions`       | `null`       |
| `selectedKeys`   | --               | Keys of the selected nodes.                                                                                                                                                                                                                                     | `any[]`                           | `[]`         |
| `selectionMode`  | `selection-mode` | Selection: one node (`single`) or several (`multiple`); none when unset.                                                                                                                                                                                        | `"multiple" \| "single"`          | `null`       |
| `styleClass`     | `style-class`    | Style class of the host.                                                                                                                                                                                                                                        | `string`                          | `null`       |
| `unstyled`       | `unstyled`       | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                         | `boolean`                         | `undefined`  |


## Events

| Event                 | Description                                                                                                                                                                   | Type                                                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `aOnNodeSelect`       | Emitted when a node is selected or unselected.                                                                                                                                | `CustomEvent<{ node: TreeNode; }>`                    |
| `aOnNodeToggle`       | Emitted when a node expands or collapses.                                                                                                                                     | `CustomEvent<{ node: TreeNode; expanded: boolean; }>` |
| `nodeExpand`          | <span style="color:red">**[DEPRECATED]**</span> Use `aOnNodeToggle`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnNodeToggle`, emitted with it until 1.0.0. | `CustomEvent<{ node: TreeNode; expanded: boolean; }>` |
| `nodeSelect`          | <span style="color:red">**[DEPRECATED]**</span> Use `aOnNodeSelect`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnNodeSelect`, emitted with it until 1.0.0. | `CustomEvent<{ node: TreeNode; }>`                    |
| `treeSelectionChange` | Emitted with the selected keys after the selection changes.                                                                                                                   | `CustomEvent<{ keys: any[]; node?: TreeNode; }>`      |


## Shadow Parts

| Part            | Description                  |
| --------------- | ---------------------------- |
| `"node"`        | A node (the list item).      |
| `"nodeContent"` | The row of a node.           |
| `"root"`        | The tree host.               |
| `"tree"`        | The list of top-level nodes. |


## CSS Custom Properties

| Name                | Description            |
| ------------------- | ---------------------- |
| `--any-tree-indent` | Indentation per level. |


## Dependencies

### Depends on

- [any-checkbox](../checkbox)

### Graph
```mermaid
graph TD;
  any-tree --> any-checkbox
  style any-tree fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
