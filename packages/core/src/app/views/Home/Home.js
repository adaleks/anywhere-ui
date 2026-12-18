import AbstractView from "../AbstractView.js";
import { COMPONENTS } from "../../data/components-meta.js";
import { navigate } from "../../navigation.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("AnywhereUI");
  }

  executeScript() {
    const componentCount = document.querySelector("#landing-component-count");
    if (componentCount) {
      componentCount.textContent = String(COMPONENTS.length);
    }

    const version = document.querySelector("#any-ui-version");
    const landingVersion = document.querySelector(".landing-version");
    if (version && landingVersion) {
      landingVersion.textContent = version.textContent.trim();
    }

    const goTo = (path) => {
      navigate(path);
    };

    const explore = document.querySelector("#landing-explore");
    const start = document.querySelector("#landing-start");
    const browse = document.querySelector("#landing-browse");
    const cta = document.querySelector("#landing-cta");

    explore?.addEventListener("aOnClick", () => goTo("components"));
    start?.addEventListener("aOnClick", () => goTo("setup"));
    browse?.addEventListener("aOnClick", () => goTo("components"));
    cta?.addEventListener("aOnClick", () => goTo("setup"));

    document
      .querySelector("#landing-quick-explore")
      ?.addEventListener("aOnClick", () => goTo("components"));
    document
      .querySelector("#landing-quick-docs")
      ?.addEventListener("aOnClick", () => goTo("setup"));
    document
      .querySelector("#landing-final-explore")
      ?.addEventListener("aOnClick", () => goTo("components"));
    document
      .querySelector("#landing-final-start")
      ?.addEventListener("aOnClick", () => goTo("setup"));

    const tabs = document.querySelector("#landing-tabs");
    if (tabs) {
      tabs.activeIndex = 0;
    }

    const miniTabs = document.querySelector("#landing-mini-tabs");
    if (miniTabs) {
      miniTabs.activeIndex = 0;
    }

    const dropdown = document.querySelector("#landing-dropdown");
    if (dropdown) {
      dropdown.options = [
        { label: "Angular", value: "angular" },
        { label: "React", value: "react" },
        { label: "Vue", value: "vue" },
        { label: "Svelte", value: "svelte" },
        { label: "Vanilla", value: "vanilla" },
      ];
      dropdown.placeholder = "Select option";
      dropdown.showClear = false;
      dropdown.anyStyle = { width: "100%" };
    }

    const toggle = document.querySelector("#landing-switch");
    if (toggle) {
      toggle.checked = true;
    }

    // Reveal the sections as they scroll into view.
    const reveals = Array.from(
      document.querySelectorAll(
        ".landing-section, .landing-feature, .landing-gallery__card, .landing-stats, .landing-footer"
      )
    );
    reveals.forEach((element) => element.classList.add("reveal"));
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach((element) => observer.observe(element));
    } else {
      reveals.forEach((element) => element.classList.add("is-visible"));
    }
  }

  async getHtml() {
    return fetch("app/views/Home/Home.html").then((data) => {
      return data.text();
    });
  }
}
