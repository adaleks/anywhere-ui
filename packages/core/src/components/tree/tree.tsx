import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Watch,
  Prop,
  h,
} from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyTreePassThroughOptions } from "./tree-pt";

export interface TreeNode {
  key?: string | number;
  label: string;
  icon?: string;
  children?: TreeNode[];
  disabled?: boolean;
  leaf?: boolean;
}

@Component({ tag: "any-tree", styleUrl: "tree.scss", shadow: true })
export class Tree {
  @Element() private element: HTMLElement;

  @Prop() nodes: TreeNode[] = [];
  @Prop() selectionMode: "single" | "multiple" = null;
  @Prop() checkbox: boolean = false;
  @Prop({ mutable: true }) expandedKeys: any[] = [];
  @Prop({ mutable: true }) selectedKeys: any[] = [];
  @Prop() disabled: boolean = false;
  @Prop() emptyMessage: string = "No nodes";
  @Prop() anyStyle: any = null;
  @Prop() styleClass: string = null;
  @Prop() pt?: AnyTreePassThroughOptions = null;
  @Prop() unstyled?: boolean = undefined;
  @Prop() externalStyles?: AnywhereStyle[] = null;

  @Event({ composed: false }) nodeSelect: EventEmitter<{ node: TreeNode }>;
  @Event({ composed: false }) nodeExpand: EventEmitter<{ node: TreeNode; expanded: boolean }>;
  @Event({ composed: false }) treeSelectionChange: EventEmitter<{ keys: any[]; node?: TreeNode }>;

  private isUnstyled = false;

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  private key(node: TreeNode): any {
    return node.key ?? node.label;
  }

  private isExpanded(node: TreeNode) {
    return this.expandedKeys.includes(this.key(node));
  }

  private isSelected(node: TreeNode) {
    return this.selectedKeys.includes(this.key(node));
  }

  private toggleExpand(node: TreeNode) {
    if (this.disabled || node.disabled || !node.children?.length) return;
    const key = this.key(node);
    const expanded = !this.isExpanded(node);
    this.expandedKeys = expanded
      ? [...this.expandedKeys, key]
      : this.expandedKeys.filter((item) => item !== key);
    this.nodeExpand.emit({ node, expanded });
  }

  private select(node: TreeNode) {
    if (this.disabled || node.disabled) return;
    const key = this.key(node);
    let keys: any[];
    if (this.selectionMode === "multiple") {
      keys = this.isSelected(node)
        ? this.selectedKeys.filter((item) => item !== key)
        : [...this.selectedKeys, key];
    } else {
      keys = this.isSelected(node) ? [] : [key];
    }
    this.selectedKeys = keys;
    this.nodeSelect.emit({ node });
    this.treeSelectionChange.emit({ keys, node });
  }

  private section(name: string, state: Record<string, unknown> = {}) {
    return splitPT(
      getPT("tree", name, this.pt, { props: this, state, instance: this }, config.get("pt", {}))
    );
  }

  private renderNode(node: TreeNode, level: number): any {
    const expanded = this.isExpanded(node);
    const selected = this.isSelected(node);
    const nodePT = this.section("node", { node, level, selected });
    const contentPT = this.section("nodeContent", { node, selected });
    const togglePT = this.section("toggle", { node, expanded });
    const labelPT = this.section("label", { node });
    const checkboxPT = this.section("checkbox", { node });
    const hasChildren = !!node.children?.length;

    return (
      <li
        {...nodePT.attrs}
        part={classNames("node", nodePT.part)}
        class={classNames("any-tree-node", nodePT.class)}
        role="treeitem"
        aria-expanded={hasChildren ? `${expanded}` : undefined}
        aria-selected={`${selected}`}
        aria-disabled={node.disabled ? "true" : undefined}
      >
        <div
          {...contentPT.attrs}
          part={classNames("nodeContent", contentPT.part)}
          class={classNames(
            "any-tree-node-content",
            selected && "any-tree-node-selected",
            node.disabled && "any-tree-node-disabled",
            contentPT.class
          )}
          style={{ paddingLeft: `${level * 1.25 + 0.25}rem` }}
        >
          <button
            {...togglePT.attrs}
            type="button"
            class={classNames("any-tree-toggle", togglePT.class)}
            aria-label={expanded ? "Collapse" : "Expand"}
            disabled={!hasChildren || this.disabled || node.disabled}
            onClick={(event) => {
              event.stopPropagation();
              this.toggleExpand(node);
            }}
          >
            {hasChildren ? (expanded ? "▾" : "▸") : ""}
          </button>
          {this.checkbox && (
            <any-checkbox
              {...checkboxPT.attrs}
              binary
              checked={selected}
              disabled={this.disabled || node.disabled}
              pt={{ input: { "aria-label": `Select ${node.label}` } }}
              onValueChange={(event) => {
                event.stopPropagation();
                this.select(node);
              }}
            ></any-checkbox>
          )}
          <button
            {...labelPT.attrs}
            type="button"
            class={classNames("any-tree-label", labelPT.class)}
            disabled={this.disabled || node.disabled}
            onClick={() => this.select(node)}
          >
            {node.label}
          </button>
        </div>
        {hasChildren && expanded && (
          <ul class="any-tree-group" role="group">
            {node.children.map((child) => this.renderNode(child, level + 1))}
          </ul>
        )}
      </li>
    );
  }

  render() {
    const rootPT = this.section("root");
    const treePT = this.section("tree");
    const emptyPT = this.section("loading");
    return (
      <Host
        {...rootPT.attrs}
        part={classNames("root", rootPT.part)}
        class={classNames("any-element", "any-component", this.isUnstyled && "any-unstyled", rootPT.class, this.styleClass)}
        style={rootPT.style || this.anyStyle}
      >
        {this.nodes.length ? (
          <ul
            {...treePT.attrs}
            part={classNames("tree", treePT.part)}
            class={classNames("any-tree", treePT.class)}
            role="tree"
          >
            {this.nodes.map((node) => this.renderNode(node, 0))}
          </ul>
        ) : (
          <div {...emptyPT.attrs} class="any-tree-empty" role="status">
            {this.emptyMessage}
          </div>
        )}
      </Host>
    );
  }
}
