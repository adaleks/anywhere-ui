import AbstractView from "../AbstractView.js";
import { COMPONENTS } from "../../data/components-meta.js";
import { MOBILE_SUPPORT } from "../../data/mobile-support.js";
import { RELEASE_HIGHLIGHTS, compareVersions } from "../../data/release-notes.js";
import { appUrl, navigate } from "../../navigation.js";

/** Pages the live phone on the home page can show (their "mobile" section). */
const PHONE_PAGES = [
  { label: "DataTable", value: "/data-table" },
  { label: "AutoComplete", value: "/autocomplete" },
  { label: "ContextMenu", value: "/contextmenu" },
  { label: "DatePicker", value: "/date-picker" },
];

const escapeHtml = (value) =>
  String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);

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

    const mobileCount = document.querySelector("#landing-mobile-count");
    if (mobileCount && MOBILE_SUPPORT.length) {
      const supported = MOBILE_SUPPORT.filter((entry) => entry.status === "supported").length;
      mobileCount.textContent = `${Math.round((supported / MOBILE_SUPPORT.length) * 100)}%`;
    }

    this.renderNews();
    this.setupPhone();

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

    const miniAutocomplete = document.querySelector("#landing-mini-ac");
    if (miniAutocomplete) {
      miniAutocomplete.options = [
        { label: "Angular", value: "angular" },
        { label: "React", value: "react" },
        { label: "Svelte", value: "svelte" },
        { label: "Vue", value: "vue" },
      ];
      miniAutocomplete.value = ["react", "svelte"];
      miniAutocomplete.anyStyle = { width: "100%" };
    }

    const toggle = document.querySelector("#landing-switch");
    if (toggle) {
      toggle.checked = true;
    }

    // Reveal the sections as they scroll into view.
    const reveals = Array.from(
      document.querySelectorAll(
        ".landing-section, .landing-feature, .landing-gallery__card, .landing-news__card, .landing-ssr__card, .landing-stats, .landing-footer"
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

  /** The newest release's highlights, from the same data as /release-notes. */
  renderNews() {
    const host = document.querySelector("#landing-news");
    // the newest curated version with highlights
    const latest = [...RELEASE_HIGHLIGHTS]
      .filter((release) => release.highlights?.length)
      .sort((a, b) => compareVersions(a.version, b.version))[0];
    if (!host || !latest?.highlights) return;
    // the strip's heading and the hero's link name the same release
    const line = latest.version.replace(/\.0$/, "");
    const versionLabel = document.querySelector("#landing-news-version");
    if (versionLabel) versionLabel.textContent = line;
    const eyebrowVersion = document.querySelector("#landing-eyebrow-version");
    if (eyebrowVersion) eyebrowVersion.textContent = `New in ${line}`;
    const eyebrowTitle = document.querySelector("#landing-eyebrow-title");
    if (eyebrowTitle) eyebrowTitle.textContent = latest.title;
    host.innerHTML = latest.highlights
      .slice(0, 4)
      .map(
        (highlight) => `
        <a class="landing-news__card" href="${appUrl(highlight.link?.href ?? "release-notes")}" data-link>
          <span class="landing-feature__icon"><i class="iconify" data-icon="${highlight.icon}"></i></span>
          <h3>${escapeHtml(highlight.title)}</h3>
          <p>${escapeHtml(highlight.text.replace(/`/g, ""))}</p>
          <span class="landing-link">${escapeHtml(highlight.link?.label ?? "Release notes")}
            <i class="iconify" data-icon="fa-solid:arrow-right"></i></span>
        </a>`
      )
      .join("");
  }

  /** The live phone: a select button switches the page it shows. */
  setupPhone() {
    const phone = document.querySelector("#landing-phone");
    const pick = document.querySelector("#landing-mobile-pick");
    if (pick) {
      pick.options = PHONE_PAGES;
      pick.value = phone?.getAttribute("path") ?? PHONE_PAGES[0].value;
      pick.addEventListener("valueChange", (event) => {
        if (phone && event.detail?.value) phone.path = event.detail.value;
      });
    }
    document
      .querySelector("#landing-mobile-docs")
      ?.addEventListener("aOnClick", () => navigate("mobile"));
  }

  async getHtml() {
    return fetch("app/views/Home/Home.html").then((data) => {
      return data.text();
    });
  }
}
