import AbstractView from "../AbstractView.js";
import { appUrl } from "../../navigation.js";

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

/** Whether the showcase shows a dark theme (as App.js decides it). */
const showcaseIsDark = () => (document.documentElement.getAttribute("data-theme") || "").includes("dark");

/**
 * The showcase theme for the sample: its dark mode and its primary scale. The
 * computed custom properties have their var() references resolved, so each
 * value is a color the sample can use as it is.
 */
const showcaseTheme = () => {
  const styles = getComputedStyle(document.documentElement);
  const primary = {};
  for (const step of STEPS) primary[step] = styles.getPropertyValue(`--any-primary-${step}`).trim();
  return { type: "any-tailwind-sample-theme", dark: showcaseIsDark(), primary };
};

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Tailwind CSS");
  }

  async getHtml() {
    return fetch("app/views/Tailwind/Tailwind.html").then((data) => data.text());
  }

  executeScript() {
    const frame = document.querySelector("#tailwind-sample");
    if (!frame) return;
    // the sample is a page of its own (app/tailwind/sample.html): Tailwind's
    // preflight and the bridge apply to its document, not to the showcase. It
    // follows the showcase theme (?showcase=1) and paints in its dark mode from
    // the start (?dark=1); it stays hidden until it has the theme's colors.
    frame.src = appUrl(`app/tailwind/sample.html?showcase=1${showcaseIsDark() ? "&dark=1" : ""}`);
    const reveal = () => frame.classList.add("framework-sample-ready");
    // the sample never answered (a script error): show it anyway
    const fallback = window.setTimeout(reveal, 4000);
    const sendTheme = () => frame.contentWindow?.postMessage(showcaseTheme(), location.origin);

    const onMessage = (event) => {
      if (event.source !== frame.contentWindow) return;
      const type = event.data?.type;
      if (type === "any-tailwind-sample-height") frame.style.height = `${Math.ceil(event.data.height)}px`;
      else if (type === "any-tailwind-sample-ready") sendTheme();
      else if (type === "any-tailwind-sample-themed") {
        window.clearTimeout(fallback);
        reveal();
      }
    };
    window.addEventListener("message", onMessage);

    // the theme switch, the settings panel's theme and its custom primary color
    // change these attributes of <html>
    const themeObserver = new MutationObserver(sendTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });

    // the router replaces the view: stop listening once the frame is gone
    const observer = new MutationObserver(() => {
      if (!frame.isConnected) {
        window.removeEventListener("message", onMessage);
        window.clearTimeout(fallback);
        themeObserver.disconnect();
        observer.disconnect();
      }
    });
    observer.observe(document.querySelector("#app") ?? document.body, { childList: true });
  }
}
