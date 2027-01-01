/**
 * Framework-neutral preview trees for the playground.
 *
 * Each section renders one tree of nodes; every framework adapter turns the
 * same tree into its own elements through its own binding (React wrappers, Vue
 * proxies, Angular proxy components, Svelte wrappers or plain custom elements).
 * A difference between the chapters therefore comes from the binding or the
 * component, never from five different demo implementations.
 *
 * Node shape:
 *   { tag, props?, on?, children? }   element (any-* component or native tag)
 *   "text"                            text node
 * `props` are properties for any-* components and attributes/properties for
 * native elements; `on` maps event names to handlers that receive the event.
 */

/** Builds a node; `on` and children are optional. */
export const h = (tag, props = {}, ...children) => {
  const { on, ...rest } = props;
  return {
    tag,
    props: rest,
    on: on ?? {},
    children: children.flat().filter((child) => child != null && child !== false),
  };
};

// Derived values are cached so a re-render passes the same instance and the
// component does not see a "new" value it would have to re-render for.
const memo = new Map();
const cached = (key, create) => {
  if (!memo.has(key)) memo.set(key, create());
  return memo.get(key);
};

// An unset option stays undefined, so the prop is not passed at all: passing
// `null` would make React and Svelte, which re-apply props on every render,
// clear the date the user just picked (an option the user never set is not
// read back from the element). An explicit null clears the value.
const toDate = (value) => {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  if (value instanceof Date) return value;
  if (Array.isArray(value)) {
    return cached(`dates:${JSON.stringify(value)}`, () => value.map(toDate));
  }
  return cached(`date:${value}`, () => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  });
};

const TOAST_MESSAGE = {
  severity: "success",
  summary: "Saved",
  detail: "Your changes were stored.",
  life: 2500,
};

/**
 * Previews for the sections that need children, triggers or value
 * conversions. Every other section renders its tag with the current props.
 * `ctx`:
 *   props   – the props to pass to the section's component (options + state)
 *   config  – every option value of the section, including demo-only ones
 *   set     – set(key, value) changes a prop of the section's component
 *   call    – call(tag, method, ...args) invokes a component method
 *   log     – log(name, detail) writes to the event log
 */
// a decorative landscape for the card's media slot, inline so the playground needs no network
const CARD_MEDIA =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93c5fd"/><stop offset="1" stop-color="#e0e7ff"/></linearGradient></defs><rect width="640" height="320" fill="url(#s)"/><circle cx="500" cy="90" r="42" fill="#fde68a"/><path d="M0 260 160 140l120 90 110-70 250 160H0z" fill="#6366f1"/><path d="M0 320 200 200l140 80 120-50 180 90z" fill="#4338ca"/></svg>'
  );

const PREVIEWS = {
  "radio-button": ({ props, config }) =>
    h(
      "any-radio-group",
      props,
      ["Angular", "Vue", "Svelte"].map((label) =>
        h("any-radio-button", {
          name: config.name,
          value: label.toLowerCase(),
          label,
        })
      )
    ),

  // the content on the line; a vertical divider gets a row of its own height
  divider: ({ props, config }) =>
    props.layout === "vertical"
      ? h(
          "div",
          // a class, not an inline style string: React takes `style` only as an object
          { class: "pg-preview-row" },
          h("span", {}, "Docs"),
          h("any-divider", props, config.content ? h("span", {}, config.content) : null),
          h("span", {}, "GitHub")
        )
      : h("any-divider", props, config.content ? h("span", {}, config.content) : null),

  // the media and the footer slots; the title and the subtitle are the section's props
  card: ({ props, config }) =>
    h(
      "div",
      { class: "pg-preview-card" },
      h(
        "any-card",
        props,
        config.media
          ? h("img", { slot: "header", src: CARD_MEDIA, alt: "" })
          : null,
        h("p", {}, "A light everyday watch with a bamboo case and a leather strap."),
        config.footer ? h("any-button", { slot: "footer", label: "Add to cart" }) : null
      )
    ),

  // header actions and a footer; the rest are the section's props
  panel: ({ props, config }) =>
    h(
      "div",
      { class: "pg-preview-panel" },
      h(
        "any-panel",
        props,
        config.icons ? h("any-button", { slot: "icons", label: "Export", styleClass: "any-button-text" }) : null,
        h("p", {}, "Orders grew by 12% and the average basket by $4 compared with last month."),
        config.footer ? h("span", { slot: "footer" }, "Updated today at 9:00") : null
      )
    ),

  // form controls under the legend
  fieldset: ({ props }) =>
    h(
      "div",
      { class: "pg-preview-panel" },
      h(
        "any-fieldset",
        props,
        h("any-input-text", { label: "Street", placeholder: "Knez Mihailova 1" }),
        h("any-input-text", { label: "City", placeholder: "Belgrade" })
      )
    ),

  // buttons in the start group, a title in the center and an action at the end
  toolbar: ({ props, config }) =>
    h(
      "div",
      { class: "pg-preview-toolbar" },
      h(
        "any-toolbar",
        props,
        h("any-button", { slot: "start", label: "New" }),
        h("any-button", { slot: "start", label: "Open", styleClass: "any-button-outlined" }),
        h("any-button", { slot: "start", label: "Save", styleClass: "any-button-outlined" }),
        config.center ? h("span", { slot: "center", class: "pg-preview-toolbar-title" }, "Report") : null,
        config.end ? h("any-button", { slot: "end", label: "Share" }) : null
      )
    ),

  // a file list next to its preview; size and minSize belong to the first panel
  splitter: ({ props, config }) =>
    h(
      "div",
      { class: "pg-preview-splitter" },
      h(
        "any-splitter",
        props,
        h("any-splitter-panel", { size: config.size, minSize: config.minSize }, h("p", {}, "Files")),
        h("any-splitter-panel", { minSize: 20 }, h("p", {}, "Preview"))
      )
    ),

  // the badge slot; the avatar's own props come from the section
  avatar: ({ props, config }) =>
    h("any-avatar", props, config.badge ? h("any-badge", { slot: "badge", value: "4", severity: "danger" }) : null),

  "tab-view": ({ props, config }) =>
    h(
      "any-tab-view",
      props,
      h("any-tab-panel", { header: "Overview" }, h("p", {}, "The first panel with any content.")),
      h(
        "any-tab-panel",
        { header: "Details", disabled: !!config.disableSecond },
        h("p", {}, "The second panel.")
      ),
      h("any-tab-panel", { header: "Notes" }, h("p", {}, "The third panel."))
    ),

  accordion: ({ props }) =>
    h(
      "any-accordion",
      props,
      h("any-accordion-panel", { header: "Shipping" }, h("p", {}, "Delivered in 2–3 business days.")),
      h("any-accordion-panel", { header: "Returns" }, h("p", {}, "Free returns within 30 days.")),
      h("any-accordion-panel", { header: "Warranty" }, h("p", {}, "Two years on every product."))
    ),

  "virtual-scroller": ({ props, config }) => {
    const custom = config.items;
    const items =
      Array.isArray(custom) && custom.length
        ? custom
        : cached(`items:${config.itemCount}`, () =>
            Array.from({ length: Number(config.itemCount) || 0 }, (_, index) => ({
              label: `Item ${index + 1}`,
              value: index + 1,
            }))
          );
    return h(
      "any-virtual-scroller",
      { ...props, items },
      h("div", { slot: "item", class: "virtual-row" }, "#=item.label#")
    );
  },

  "ripple-effect": ({ props, log }) =>
    h(
      "div",
      {
        class: "ripple-host",
        tabindex: "0",
        on: { click: () => log("click", { type: props.type }) },
      },
      "Click me",
      h("any-ripple-effect", props)
    ),

  dialog: ({ props, set }) => [
    h("any-button", { label: "Open dialog", on: { aOnClick: () => set("visible", true) } }),
    h(
      "any-dialog",
      props,
      h("p", {}, "Dialog content uses the shared overlay controller."),
      h(
        "div",
        { slot: "footer", class: "demo-actions" },
        h("any-button", {
          label: "Close",
          styleClass: "any-button-text",
          on: { aOnClick: () => set("visible", false) },
        })
      )
    ),
  ],

  drawer: ({ props, set }) => [
    h("any-button", { label: "Open drawer", on: { aOnClick: () => set("visible", true) } }),
    h("any-drawer", props, h("p", {}, "Drawer content uses the same focus contract.")),
  ],

  "confirm-dialog": ({ props, set }) => [
    h("any-button", {
      label: "Delete project",
      styleClass: "any-button-danger",
      on: { aOnClick: () => set("visible", true) },
    }),
    h("any-confirm-dialog", props),
  ],

  tooltip: ({ props }) =>
    h("any-tooltip", props, h("any-button", { label: "Hover or focus me", styleClass: "any-button-outlined" })),

  popover: ({ props }) =>
    h(
      "any-popover",
      props,
      h("any-button", { slot: "trigger", label: "Open popover" }),
      h("p", { class: "popover-copy" }, "Popover content with any markup.")
    ),

  contextmenu: ({ props }) =>
    h(
      "any-contextmenu",
      props,
      h("div", { class: "context-target", tabindex: "0" }, "Right click or press Shift+F10")
    ),

  toast: ({ props, call }) => [
    h("any-button", {
      label: "Show toast",
      on: { aOnClick: () => call("any-toast", "show", { ...TOAST_MESSAGE }) },
    }),
    h("any-toast", props),
  ],

  "date-picker": ({ props }) =>
    h("any-date-picker", {
      ...props,
      value: toDate(props.value),
      minDate: toDate(props.minDate),
      maxDate: toDate(props.maxDate),
      disabledDates: Array.isArray(props.disabledDates) ? toDate(props.disabledDates) : props.disabledDates,
      hourFormat: props.hourFormat === "12" || props.hourFormat === "24" ? props.hourFormat : undefined,
    }),
};

/** The preview tree of a section: one node or a list of sibling nodes. */
export const previewFor = (section, ctx) => {
  const preview = PREVIEWS[section.id];
  const tree = preview ? preview(ctx) : h(section.tag, ctx.props);
  return Array.isArray(tree) ? tree : [tree];
};
