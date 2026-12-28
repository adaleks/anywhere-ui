import AbstractView from "../AbstractView.js";
import { appUrl } from "../../navigation.js";

/** Whether the showcase shows a dark theme (as App.js decides it). */
const showcaseIsDark = () => (document.documentElement.getAttribute("data-theme") || "").includes("dark");

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("CSS frameworks");
  }

  async getHtml() {
    return fetch("app/views/CssFrameworks/CssFrameworks.html").then((data) => data.text());
  }

  executeScript() {
    const frames = [...document.querySelectorAll(".framework-sample")];
    if (!frames.length) return;
    const cleanups = [];

    for (const frame of frames) {
      // each sample is a page of its own (app/frameworks/*.html): the
      // framework's CSS applies to its document, not to the showcase. It follows
      // the showcase's dark mode (?showcase=1), paints in it from the start
      // (?dark=1) and stays hidden until it has it.
      frame.src = appUrl(`${frame.dataset.sample}?showcase=1${showcaseIsDark() ? "&dark=1" : ""}`);
      const reveal = () => frame.classList.add("framework-sample-ready");
      // the sample never answered (a script error): show it anyway
      const fallback = window.setTimeout(reveal, 4000);
      const onMessage = (event) => {
        if (event.source !== frame.contentWindow) return;
        const type = event.data?.type;
        if (type === "any-framework-sample-height") frame.style.height = `${Math.ceil(event.data.height)}px`;
        else if (type === "any-framework-sample-ready") sendTheme(frame);
        else if (type === "any-framework-sample-themed") {
          window.clearTimeout(fallback);
          reveal();
        }
      };
      window.addEventListener("message", onMessage);
      cleanups.push(() => {
        window.removeEventListener("message", onMessage);
        window.clearTimeout(fallback);
      });
    }

    function sendTheme(frame) {
      frame.contentWindow?.postMessage({ type: "any-framework-sample-theme", dark: showcaseIsDark() }, location.origin);
    }

    // the theme switch and the settings panel change data-theme on <html>
    const themeObserver = new MutationObserver(() => frames.forEach(sendTheme));
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // the router replaces the view: stop listening once the frames are gone
    const observer = new MutationObserver(() => {
      if (!frames[0].isConnected) {
        cleanups.forEach((cleanup) => cleanup());
        themeObserver.disconnect();
        observer.disconnect();
      }
    });
    observer.observe(document.querySelector("#app") ?? document.body, { childList: true });
  }
}
