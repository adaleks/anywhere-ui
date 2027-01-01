import { THEMES } from "../../app/data/themes.js";

/**
 * Every theme the showcase offers (`""` is the default theme), read from the showcase's own list
 * (`src/app/data/themes.js`), so a contrast test covers a new theme without being edited (#459).
 */
export const SHOWCASE_THEMES: string[] = THEMES.map((theme: { value: string }) => theme.value);

/**
 * A test that reloads a page once per showcase theme does work in proportion to the number of
 * themes: it gets the configured timeout (30s, 60s in the slow-frames mode) for every 8 themes,
 * the number the timeout was set for, so a new theme never turns it into a timeout.
 */
export const themeLoopTimeout = (configured: number) => configured * Math.ceil(SHOWCASE_THEMES.length / 8);
