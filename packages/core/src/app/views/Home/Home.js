import AbstractView from "../AbstractView.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("AnywhereUI");
  }

  executeScript() {
    const version = document.querySelector("#any-ui-version");
    const landingVersion = document.querySelector(".landing-version");
    if (version && landingVersion) {
      landingVersion.textContent = version.textContent.trim();
    }

    const goTo = (hash) => {
      window.location.hash = hash;
    };

    const explore = document.querySelector("#landing-explore");
    const start = document.querySelector("#landing-start");
    const browse = document.querySelector("#landing-browse");
    const cta = document.querySelector("#landing-cta");

    explore?.addEventListener("aOnClick", () => goTo("#/components"));
    start?.addEventListener("aOnClick", () => goTo("#/setup"));
    browse?.addEventListener("aOnClick", () => goTo("#/components"));
    cta?.addEventListener("aOnClick", () => goTo("#/setup"));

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
  }

  async getHtml() {
    return fetch("app/views/Home/Home.html").then((data) => {
      return data.text();
    });
  }
}
