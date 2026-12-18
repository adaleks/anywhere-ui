// Showcase URL helpers shared by the router, views and docs components.
//
// The showcase is served from the repository root locally and from a project
// subdirectory on GitHub Pages. The deployment script writes the deployed
// base into <meta name="any-ui-base">; development keeps the default "/".
const BASE_META = 'meta[name="any-ui-base"]';

export const getBasePath = () => {
  if (typeof document === "undefined") return "/";
  const content =
    document.querySelector(BASE_META)?.getAttribute("content") || "/";
  const withLeadingSlash = content.startsWith("/") ? content : `/${content}`;
  return withLeadingSlash.endsWith("/")
    ? withLeadingSlash
    : `${withLeadingSlash}/`;
};

/** Converts a browser pathname into the app route path, without the base. */
export const routeFromPathname = (pathname = "/") => {
  const base = getBasePath();
  const path = pathname || "/";
  let route = path.startsWith(base) ? path.slice(base.length) : path;
  route = `/${route}`.replace(/\/+$/, "");
  return route || "/";
};

export const getRoutePath = () =>
  typeof window === "undefined" ? "/" : routeFromPathname(window.location.pathname);

export const routeFromUrl = (url) => {
  try {
    return routeFromPathname(new URL(url, window.location.href).pathname);
  } catch {
    return "/";
  }
};

/** Builds an absolute-in-the-app URL that already contains the deployed base. */
export const appUrl = (path = "/") => {
  const base = getBasePath();
  const route = String(path || "/");
  const normalized = route.startsWith("/") ? route : `/${route}`;
  return normalized === "/" ? base : base + normalized.replace(/^\/+/, "");
};

/**
 * Navigates between showcase routes. The router listens for popstate, so this
 * also covers programmatic navigation from the landing page and cards.
 */
export const navigate = (path, { replace = false } = {}) => {
  if (typeof window === "undefined") return;
  const url = appUrl(path);
  window.history[replace ? "replaceState" : "pushState"](null, "", url);
  window.dispatchEvent(new PopStateEvent("popstate"));
};

/** Updates the URL anchor without treating it as a route change. */
export const setAnchor = (id, { replace = false } = {}) => {
  if (typeof window === "undefined") return;
  const hash = id ? `#${encodeURIComponent(id)}` : "";
  const url = `${window.location.pathname}${window.location.search}${hash}`;
  window.history[replace ? "replaceState" : "pushState"](null, "", url);
};
