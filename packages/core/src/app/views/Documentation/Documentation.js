import AbstractView from "../AbstractView.js";
import { appUrl } from "../../navigation.js";

const GUIDES = [
  {
    title: "Get Started",
    path: "/setup",
    icon: "fa-solid:rocket",
    description: "Install the packages, register the custom elements and set up Angular, React or Vue.",
  },
  {
    title: "Components",
    path: "/components",
    icon: "fa-solid:grid",
    description: "Browse the full catalogue with filtering by name, category and feature.",
  },
  {
    title: "Theming",
    path: "/theming",
    icon: "fa-solid:palette",
    description: "Switch between the shipped themes and learn the CSS variable tokens.",
  },
];

const card = (guide) => `
      <a class="hub-card" href="${appUrl(guide.path)}" data-link>
        <span class="hub-card__icon"><i class="iconify" data-icon="${guide.icon}"></i></span>
        <span class="hub-card__body">
          <span class="hub-card__title">${guide.title}</span>
          <span class="hub-card__desc">${guide.description}</span>
        </span>
        <i class="iconify hub-card__arrow" data-icon="fa-solid:arrow-right"></i>
      </a>`;

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Documentation");
  }

  async getHtml() {
    return `
<div class="content-section introduction">
  <div class="feature-intro">
    <h1>Documentation</h1>
    <p>Guides for installing, using and theming AnywhereUI.</p>
  </div>
</div>
<div class="content-section overview">
  <div class="overview-grid overview-grid--hub">${GUIDES.map(card).join("")}
  </div>
  <div class="hub-links">
    <a href="https://github.com/adaleks/anywhere-ui" target="_blank" rel="noopener">
      <i class="iconify" data-icon="fa-brands:github"></i> Repository
    </a>
    <a href="https://github.com/adaleks/anywhere-ui/blob/main/CHANGELOG.md" target="_blank" rel="noopener">
      <i class="iconify" data-icon="fa-solid:list"></i> Changelog
    </a>
    <a href="https://github.com/adaleks/anywhere-ui#versioning" target="_blank" rel="noopener">
      <i class="iconify" data-icon="fa-solid:code-branch"></i> Versioning
    </a>
    <a href="https://github.com/adaleks/anywhere-ui/issues" target="_blank" rel="noopener">
      <i class="iconify" data-icon="fa-solid:exclamation-circle"></i> Issues
    </a>
  </div>
</div>`;
  }

  executeScript() {}
}
