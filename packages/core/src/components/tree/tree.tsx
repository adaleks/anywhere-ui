import {
  AttrDeserialize,
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Watch,
  Prop,
  State,
  h,
} from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { AnyTreePassThroughOptions } from "./tree-pt";
import { containComponentEvents } from "../../utils/events";
import { parseJsonAttribute } from "../../utils/json-attribute";

export interface TreeNode {
  key?: string | number;
  label: string;
  icon?: string;
  children?: TreeNode[];
  disabled?: boolean;
  leaf?: boolean;
}

/**
 * Tree shows hierarchical data: nodes expand and collapse, and can be
 * selected one at a time, several at a time, or with checkboxes.
 *
 * In mobile mode (`deviceMode`) the rows, toggles and checkboxes are
 * touch-sized, the indentation is compact so deep levels still fit a 320px
 * screen, and a pressed row gets feedback instead of a hover state.
 *
 * @part root - The tree host.
 * @part tree - The list of top-level nodes.
 * @part node - A node (the list item).
 * @part nodeContent - The row of a node.
 */
@Component({ tag: "any-tree", styleUrl: "tree.scss", shadow: true })
export class Tree {
  @Element() private element: HTMLElement;

  /** The nodes to show; a node's `children` are shown when it is expanded. */
  @Prop() nodes: TreeNode[] = [];

  /** Reads `nodes` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("nodes")
  protected nodesFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /** Selection: one node (`single`) or several (`multiple`); none when unset. */
  @Prop() selectionMode: "single" | "multiple" = null;

  /** Shows a checkbox per node that selects it. */
  @Prop() checkbox: boolean = false;

  /** Keys (`key`, or `label` without one) of the expanded nodes. */
  @Prop({ mutable: true }) expandedKeys: any[] = [];

  /** Reads `expandedKeys` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("expandedKeys")
  protected expandedKeysFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /** Keys of the selected nodes. */
  @Prop({ mutable: true }) selectedKeys: any[] = [];

  /** Reads `selectedKeys` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("selectedKeys")
  protected selectedKeysFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /** Disables the whole tree: nothing expands, collapses or gets selected. */
  @Prop() disabled: boolean = false;

  /** Text shown when there are no nodes. */
  @Prop() emptyMessage: string = "No nodes";

  /**
   * Presentation: `mobile` uses touch-sized rows, toggles and checkboxes with
   * a compact indentation, `desktop` the compact rows and `auto` follows the
   * viewport and touch input. Inherits the closest ancestor's `deviceMode`,
   * then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Inline style of the host. */
  @Prop() anyStyle: any = null;

  /** Style class of the host. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the tree sections. */
  @Prop() pt?: AnyTreePassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /** External styles adopted into this component's shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /** Emitted when a node is selected or unselected. */
  @Event() aOnNodeSelect: EventEmitter<{ node: TreeNode }>;

  /** Emitted when a node expands or collapses. */
  @Event() aOnNodeToggle: EventEmitter<{ node: TreeNode; expanded: boolean }>;

  /** Emitted with the selected keys after the selection changes. */
  @Event() treeSelectionChange: EventEmitter<{ keys: any[]; node?: TreeNode }>;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private isUnstyled = false;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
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
    this.aOnNodeToggle.emit({ node, expanded });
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
    this.aOnNodeSelect.emit({ node });
    this.treeSelectionChange.emit({ keys, node });
  }

  private section(name: string, state: Record<string, unknown> = {}) {
    return splitPT(
      getPT(
        "tree",
        name,
        this.pt,
        { props: this, state: { ...state, deviceMode: this.resolvedDeviceMode }, instance: this },
        config.get("pt", {})
      )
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
          // the indentation per level is --any-tree-indent (compact in mobile mode)
          style={{ "--any-tree-level": String(level) }}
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
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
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
