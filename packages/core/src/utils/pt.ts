/**
 * Pass Through (PT) support.
 *
 * A PT section describes the attributes that should be added to a component
 * section, for example `box`, `input` or `label`. Section values can be plain
 * objects or functions that receive the component context.
 */

export interface PTContext {
  /** Component props / instance. */
  props?: Record<string, any>;
  /**
   * Runtime state such as `checked`, `focused` or `disabled`. Components
   * with a mobile presentation also pass `deviceMode` (`"mobile"` or
   * `"desktop"`, after `auto` is resolved).
   */
  state?: Record<string, any>;
  /** Component instance. */
  instance?: any;
}

export type PTValue =
  | Record<string, any>
  | ((context: PTContext) => Record<string, any> | undefined);

export type PTSection = PTValue | Array<PTValue | undefined>;

/**
 * Global or instance-level PT options, keyed by component tag
 * (for example `checkbox`) and then by section (`root`, `box`, ...).
 */
export type PTOptions = Record<string, PTSection | undefined>;

/** Global PT configuration, keyed by component name. */
export type PTGlobalOptions = Record<string, PTOptions | undefined>;

const isObject = (value: any): value is Record<string, any> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

/**
 * Builds a class string from strings, arrays and objects. Falsy entries are
 * ignored; object keys are included when their value is truthy.
 */
export const classNames = (...args: any[]): string => {
  const classes: string[] = [];

  const append = (value: any) => {
    if (!value) {
      return;
    }
    if (typeof value === "string" || typeof value === "number") {
      classes.push(String(value));
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(append);
      return;
    }
    if (isObject(value)) {
      Object.entries(value).forEach(([key, enabled]) => {
        if (enabled) {
          classes.push(key);
        }
      });
    }
  };

  args.forEach(append);
  return classes.join(" ").trim();
};

const mergeClass = (base: any, override: any): string | undefined => {
  const value = classNames(base, override);
  return value || undefined;
};

const mergeStyle = (base: any, override: any): any => {
  if (base === undefined) {
    return override;
  }
  if (override === undefined) {
    return base;
  }
  if (isObject(base) && isObject(override)) {
    return { ...base, ...override };
  }
  return `${base};${override}`;
};

/**
 * Resolves an object or function section into a plain attributes object.
 */
export const resolvePT = (
  value: PTSection | undefined,
  context: PTContext
): Record<string, any> => {
  if (!value) {
    return {};
  }
  if (Array.isArray(value)) {
    return value.reduce(
      (result, entry) => mergePT(result, resolvePT(entry, context)),
      {} as Record<string, any>
    );
  }
  if (typeof value === "function") {
    return value(context) ?? {};
  }
  return { ...value };
};

/**
 * Merges two resolved PT objects. `class` and `style` are combined, while all
 * other attributes from `override` win.
 */
export const mergePT = (
  base: Record<string, any> = {},
  override: Record<string, any> = {}
): Record<string, any> => {
  const result: Record<string, any> = { ...base, ...override };

  if (base.class !== undefined || override.class !== undefined) {
    result.class = mergeClass(base.class, override.class);
  }
  if (base.style !== undefined || override.style !== undefined) {
    result.style = mergeStyle(base.style, override.style);
  }
  if (base.part !== undefined || override.part !== undefined) {
    result.part = mergeClass(base.part, override.part);
  }

  return result;
};

/**
 * Resolves the effective PT attributes for one component section.
 *
 * Merge order is global (`pt[component][section]`) followed by the instance
 * `pt` prop, so an instance can extend or override the global configuration.
 */
export const getPT = (
  component: string,
  section: string,
  instancePT: PTOptions | undefined,
  context: PTContext,
  globalPT: PTGlobalOptions = {}
): Record<string, any> => {
  const globalSection = globalPT?.[component]?.[section];
  const instanceSection = instancePT?.[section];

  return mergePT(
    resolvePT(globalSection, context),
    resolvePT(instanceSection, context)
  );
};

/**
 * Splits resolved PT options into the JSX-friendly pieces. `class`, `style` and
 * `part` need explicit handling next to the component's own values; everything
 * else can be spread as attributes.
 */
export interface SplitPT {
  attrs: Record<string, any>;
  class?: string;
  style?: any;
  part?: string;
}

export const splitPT = (options: Record<string, any> = {}): SplitPT => {
  const { class: className, style, part, ...attrs } = options;
  return { attrs, class: className, style, part };
};

/**
 * Merges inline styles coming from `anyStyle` and PT.
 */
export const mergeStyles = (...styles: any[]): any => {
  const defined = styles.filter(
    (style) => style !== undefined && style !== null && style !== ""
  );
  if (!defined.length) {
    return undefined;
  }
  if (defined.every(isObject)) {
    return Object.assign({}, ...defined);
  }
  return defined
    .map((style) =>
      isObject(style)
        ? Object.entries(style)
            .map(([key, value]) => `${key}:${value}`)
            .join(";")
        : style
    )
    .join(";");
};
