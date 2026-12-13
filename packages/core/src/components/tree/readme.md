# any-tree



<!-- Auto Generated Below -->


## Properties

| Property         | Attribute        | Description | Type                        | Default      |
| ---------------- | ---------------- | ----------- | --------------------------- | ------------ |
| `anyStyle`       | `any-style`      |             | `any`                       | `null`       |
| `checkbox`       | `checkbox`       |             | `boolean`                   | `false`      |
| `disabled`       | `disabled`       |             | `boolean`                   | `false`      |
| `emptyMessage`   | `empty-message`  |             | `string`                    | `"No nodes"` |
| `expandedKeys`   | --               |             | `any[]`                     | `[]`         |
| `externalStyles` | --               |             | `AnywhereStyle[]`           | `null`       |
| `nodes`          | --               |             | `TreeNode[]`                | `[]`         |
| `pt`             | --               |             | `AnyTreePassThroughOptions` | `null`       |
| `selectedKeys`   | --               |             | `any[]`                     | `[]`         |
| `selectionMode`  | `selection-mode` |             | `"multiple" \| "single"`    | `null`       |
| `styleClass`     | `style-class`    |             | `string`                    | `null`       |
| `unstyled`       | `unstyled`       |             | `boolean`                   | `undefined`  |


## Events

| Event                 | Description | Type                                                  |
| --------------------- | ----------- | ----------------------------------------------------- |
| `nodeExpand`          |             | `CustomEvent<{ node: TreeNode; expanded: boolean; }>` |
| `nodeSelect`          |             | `CustomEvent<{ node: TreeNode; }>`                    |
| `treeSelectionChange` |             | `CustomEvent<{ keys: any[]; node?: TreeNode; }>`      |


## Dependencies

### Used by

 - [tree-basic](../app-showcase/pages/tree/tree-basic)
 - [tree-checkbox](../app-showcase/pages/tree/tree-checkbox)
 - [tree-disabled](../app-showcase/pages/tree/tree-disabled)
 - [tree-selection](../app-showcase/pages/tree/tree-selection)

### Depends on

- [any-checkbox](../checkbox)

### Graph
```mermaid
graph TD;
  any-tree --> any-checkbox
  tree-basic --> any-tree
  tree-checkbox --> any-tree
  tree-disabled --> any-tree
  tree-selection --> any-tree
  style any-tree fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
