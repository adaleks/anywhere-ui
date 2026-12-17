// Import statements for various views
import GetStarted from "./views/GetStarted/GetStarted.js";
import Home from "./views/Home/Home.js";
import Components from "./views/Components/Components.js";
import Documentation from "./views/Documentation/Documentation.js";
import { COMPONENTS } from "./data/components-meta.js";
import Theming from "./views/Theming/Theming.js";
import PassThrough from "./views/PassThrough/PassThrough.js";
import MobileMode from "./views/MobileMode/MobileMode.js";
import Listbox from "./views/Listbox/Listbox.js";
import Dropdown from "./views/Dropdown/Dropdown.js";
import VirtualScroller from "./views/VirtualScroller/VirtualScroller.js";
import Paginator from "./views/Paginator/Paginator.js";
import DataTable from "./views/DataTable/DataTable.js";
import DatePicker from "./views/DatePicker/DatePicker.js";
import AutoComplete from "./views/AutoComplete/AutoComplete.js";
import SelectButton from "./views/SelectButton/SelectButton.js";
import ToggleButton from "./views/ToggleButton/ToggleButton.js";
import Slider from "./views/Slider/Slider.js";
import Tree from "./views/Tree/Tree.js";
import Accordion from "./views/Accordion/Accordion.js";
import ConfirmDialog from "./views/ConfirmDialog/ConfirmDialog.js";
import Skeleton from "./views/Skeleton/Skeleton.js";
import ProgressBar from "./views/ProgressBar/ProgressBar.js";
import InputText from "./views/InputText/InputText.js";
import InputTextarea from "./views/InputTextarea/InputTextarea.js";
import InputNumber from "./views/InputNumber/InputNumber.js";
import InputSwitch from "./views/InputSwitch/InputSwitch.js";
import Checkbox from "./views/Checkbox/Checkbox.js";
import TabView from "./views/TabView/TabView.js";
import Button from "./views/Button/Button.js";
import Badge from "./views/Badge/Badge.js";
import Tag from "./views/Tag/Tag.js";
import Chip from "./views/Chip/Chip.js";
import RippleEffect from "./views/RippleEffect/RippleEffect.js";
import RadioButton from "./views/RadioButton/RadioButton.js";
import Multiselect from "./views/Multiselect/Multiselect.js";
import Dialog from "./views/Dialog/Dialog.js";
import Drawer from "./views/Drawer/Drawer.js";
import Tooltip from "./views/Tooltip/Tooltip.js";
import Popover from "./views/Popover/Popover.js";
import Menu from "./views/Menu/Menu.js";
import Menubar from "./views/Menubar/Menubar.js";
import Breadcrumb from "./views/Breadcrumb/Breadcrumb.js";
import ContextMenu from "./views/ContextMenu/ContextMenu.js";
import Toast from "./views/Toast/Toast.js";

// A cache to store HTML templates with expiration time
const templateCache = {};
const tplCacheTimeout = 500000; // Timeout for template cache in milliseconds

// Function to convert a path string to a regular expression
const pathToRegex = (path) =>
  new RegExp("^" + path.replace(/\//g, "\\/").replace(/:\w+/g, "(.+)") + "$");

// Function to extract route parameters from a matched URL
const getParams = (match) => {
  const values = match.result.slice(1);
  const keys = Array.from(match.route.path.matchAll(/:(\w+)/g)).map(
    (result) => result[1]
  );

  return Object.fromEntries(
    keys.map((key, i) => {
      return [key, values[i]];
    })
  );
};

// Function to navigate to a given URL using pushState
const navigateTo = (url) => {
  history.pushState(null, null, url);
  router();
};

// Functions to add or remove CSS classes from an element
const addClass = (element, className) => {
  if (element.classList) element.classList.add(className);
  else element.className += " " + className;
};

const removeClass = (element, className) => {
  if (element.classList) element.classList.remove(className);
  else
    element.className = element.className.replace(
      new RegExp("(^|\\b)" + className.split(" ").join("|") + "(\\b|$)", "gi"),
      " "
    );
};

// Function to hide the sidebar menu
const hideMenu = () => {
  removeClass(document.body, "blocked-scroll");
  removeClass(document.querySelector(".layout-sidebar"), "active");
  removeClass(document.querySelector(".layout-mask"), "layout-mask-active");
};

// Function to show the sidebar menu
const onMenuButtonClick = () => {
  addClass(document.body, "blocked-scroll");
  addClass(document.querySelector(".layout-sidebar"), "active");
  addClass(document.querySelector(".layout-mask"), "layout-mask-active");
};

// Function to update the active state of menu items based on the current path
const updateMenuActiveState = (currentPath) => {
  // Only the sidebar navigation; the landing header has its own active-state
  // logic in router() (tagging every [data-link] used to mark all three items).
  const menuItems = document.querySelectorAll(".nav__link[data-link]");
  const current = removeSecondPartOfUrl(location.hash.replace("#", ""));
  menuItems.forEach(function (item) {
    item.classList.remove("active");
    if (location.hash === "") {
      menuItems[0].classList.add("active");
    } else {
      const href = item.getAttribute("href") || "";
      const linkPath = href.includes("#")
        ? href.slice(href.indexOf("#") + 1)
        : href;
      if (linkPath === current) {
        item.classList.add("active");
      }
    }
  });
};

const removeSecondPartOfUrl = (inputUrl) => {
  // Split the URL by "/"
  var parts = inputUrl.split("/");

  // Check if there are at least two parts (i.e., /checkbox/label format)
  if (parts.length >= 2) {
    // Remove the second part (label) by taking the first part (checkbox)
    var newUrl = "/" + parts[1];
    return newUrl;
  } else {
    // If there's only one part or no parts, return the original URL
    return inputUrl;
  }
};

// The main router function to handle URL routing and view updates
const router = async () => {
  const routes = [
    {
      path: "/",
      view: Home,
    },
    {
      path: "/setup",
      view: GetStarted,
    },
    {
      path: "/components",
      view: Components,
    },
    {
      path: "/documentation",
      view: Documentation,
    },
    {
      path: "/theming",
      view: Theming,
    },
    {
      path: "/pass-through",
      view: PassThrough,
    },
    {
      path: "/mobile",
      view: MobileMode,
    },
    {
      path: "/listbox",
      view: Listbox,
    },
    {
      path: "/dropdown",
      view: Dropdown,
    },
    {
      path: "/virtual-scroller",
      view: VirtualScroller,
    },
    {
      path: "/paginator",
      view: Paginator,
    },
    {
      path: "/data-table",
      view: DataTable,
    },
    {
      path: "/tree",
      view: Tree,
    },
    {
      path: "/accordion",
      view: Accordion,
    },
    {
      path: "/confirm-dialog",
      view: ConfirmDialog,
    },
    {
      path: "/skeleton",
      view: Skeleton,
    },
    {
      path: "/progress-bar",
      view: ProgressBar,
    },
    {
      path: "/input-text",
      view: InputText,
    },
    {
      path: "/textarea",
      view: InputTextarea,
    },
    {
      path: "/input-number",
      view: InputNumber,
    },
    {
      path: "/autocomplete",
      view: AutoComplete,
    },
    {
      path: "/select-button",
      view: SelectButton,
    },
    {
      path: "/toggle-button",
      view: ToggleButton,
    },
    {
      path: "/slider",
      view: Slider,
    },
    {
      path: "/date-picker",
      view: DatePicker,
    },
    {
      path: "/input-switch",
      view: InputSwitch,
    },
    {
      path: "/checkbox",
      view: Checkbox,
    },
    {
      path: "/tab-view",
      view: TabView,
    },
    {
      path: "/button",
      view: Button,
    },
    {
      path: "/badge",
      view: Badge,
    },
    {
      path: "/tag",
      view: Tag,
    },
    {
      path: "/chip",
      view: Chip,
    },
    {
      path: "/ripple-effect",
      view: RippleEffect,
    },
    {
      path: "/radio-button",
      view: RadioButton,
    },
    {
      path: "/multiselect",
      view: Multiselect,
    },
    {
      path: "/dialog",
      view: Dialog,
    },
    {
      path: "/drawer",
      view: Drawer,
    },
    {
      path: "/tooltip",
      view: Tooltip,
    },
    {
      path: "/popover",
      view: Popover,
    },
    {
      path: "/menu",
      view: Menu,
    },
    {
      path: "/menubar",
      view: Menubar,
    },
    {
      path: "/breadcrumb",
      view: Breadcrumb,
    },
    {
      path: "/contextmenu",
      view: ContextMenu,
    },
    {
      path: "/toast",
      view: Toast,
    },
  ];

  const currentPath = location.pathname;
  updateMenuActiveState(currentPath);

  const potentialMatches = routes.map((route) => {
    return {
      route: route,
      result: removeSecondPartOfUrl(location.hash.replace("#", "")).match(
        pathToRegex(route.path)
      ),
    };
  });

  let match = potentialMatches.find(
    (potentialMatch) => potentialMatch.result !== null
  );

  if (!match) {
    match = {
      route: routes[0],
      result: [location.pathname],
    };
  }

  const view = new match.route.view(getParams(match));
  const viewPath = match.route.path;

  let html = templateCache[viewPath]?.html;
  const expires = templateCache[viewPath]?.expires;

  if (!html || expires < Date.now()) {
    html = await view.getHtml();
    const expirationTime = Date.now() + tplCacheTimeout; // expire after 1 minute
    templateCache[viewPath] = {
      html,
      expires: expirationTime,
    };
  }

  document.querySelector("#app").innerHTML = html;
  if (Prism) {
    Prism.highlightAll();
  }

  view.executeScript();
  document.body.classList.toggle("landing-page", viewPath === "/");

  const sectionByPath = {
    "/": "Home",
    "/documentation": "Documentation",
    "/setup": "Documentation",
    "/components": "Components",
    "/theming": "Theming",
    "/pass-through": "Pass Through",
  };
  const activeSection = sectionByPath[viewPath] ?? "";
  document.querySelectorAll(".landing-nav a").forEach((link) => {
    link.classList.toggle(
      "active",
      !!activeSection && link.textContent.trim() === activeSection
    );
  });

  const activeSidebarLink = document.querySelector(".nav__link.active");
  if (activeSidebarLink) {
    const items = activeSidebarLink.closest(".menu-items");
    const category = items?.previousElementSibling;
    if (category?.classList.contains("menu-category")) {
      category.classList.remove("collapsed");
      items.hidden = false;
      const label = category
        .querySelector(".menu-category__label")
        ?.textContent.trim();
      if (label) {
        const collapsedGroups = JSON.parse(
          localStorage.getItem("sidebarCollapsedGroups") || "{}"
        );
        collapsedGroups[label] = false;
        localStorage.setItem(
          "sidebarCollapsedGroups",
          JSON.stringify(collapsedGroups)
        );
      }
    }
  }
  hideMenu();

  // Hide the boot loader and reveal the shell only after the view is rendered.
  const bootLoader = document.querySelector(".loader");
  if (bootLoader) bootLoader.style.display = "none";

  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      document.documentElement.style.visibility = "visible";
      scrollEmbedSection();
    })
  );
};

const isEmbed = () => document.documentElement.classList.contains("embed-mode");

/**
 * The device preview iframe follows the showcase theme live: the parent page
 * writes the settings to localStorage, which fires "storage" here.
 */
const syncThemeFromStorage = () => {
  const root = document.documentElement;
  const read = (key) => localStorage.getItem(key);
  const theme = read("anywhereTheme");
  if (theme) root.setAttribute("data-theme", theme);
  else root.removeAttribute("data-theme");
  const design = read("anywhereDesign");
  if (design && design !== "default") root.setAttribute("data-design", design);
  else root.removeAttribute("data-design");
  const style = read("anywhereStyle");
  root.classList.toggle("style-compact", style === "compact");
  root.classList.toggle("style-editorial", style === "editorial");
  const primary = read("anywherePrimaryColor");
  const boot = window.AnywhereThemeBoot;
  if (primary) boot?.applyPrimary(primary);
  else boot?.tokens.forEach((token) => root.style.removeProperty(token));
  const wrapper = document.querySelector(".layout-wrapper");
  const dark = (theme || "").includes("dark");
  wrapper?.classList.toggle("layout-wrapper-dark", dark);
  wrapper?.classList.toggle("layout-wrapper-light", !dark);
};

if (isEmbed()) {
  window.addEventListener("storage", (event) => {
    if (!event.key || event.key.startsWith("anywhere")) syncThemeFromStorage();
  });
}

/** In the device preview, scrolls to the section named by ?section=. */
const scrollEmbedSection = () => {
  const section = new URLSearchParams(location.search).get("section");
  if (!isEmbed() || !section) return;
  const target = document.getElementById(section);
  target?.scrollIntoView({ block: "start" });
};

// Event listener when the DOM content is loaded
document.addEventListener("DOMContentLoaded", () => {
  document.body.addEventListener("click", (e) => {
    const link = e.target.closest("[data-link]");
    if (link) {
      e.preventDefault();
      const currentPath = link.href.substring(link.href.indexOf("#"));
      previousPathname = removeSecondPartOfUrl(currentPath);
      const path = location.hash;
      if (currentPath === path) return;
      navigateTo(currentPath);
      updateMenuActiveState(currentPath);
    }
  });

  // Theme quick toggle in the topbar: keeps the current theme family and only
  // flips its light/dark variant.
  const THEME_PAIRS = {
    "": "anywhere-default-dark-violet",
    "anywhere-default-dark-violet": "",
    "anywhere-default-light-purple": "anywhere-default-dark-purple",
    "anywhere-default-dark-purple": "anywhere-default-light-purple",
    "bootstrap4-light-blue": "bootstrap4-dark-blue",
    "bootstrap4-dark-blue": "bootstrap4-light-blue",
    "bootstrap4-light-purple": "bootstrap4-dark-purple",
    "bootstrap4-dark-purple": "bootstrap4-light-purple",
  };

  const themeToggle = document.querySelector("#landing-theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const html = document.documentElement;
      const wrapper = document.querySelector(".layout-wrapper");
      const current = html.getAttribute("data-theme") || "";
      let next = THEME_PAIRS[current];
      if (next === undefined) {
        next = current.includes("dark")
          ? current.replace("dark", "light")
          : current.replace("light", "dark");
      }
      if (next) {
        html.setAttribute("data-theme", next);
        localStorage.setItem("anywhereTheme", next);
      } else {
        html.removeAttribute("data-theme");
        localStorage.removeItem("anywhereTheme");
      }
      const isDark = next.includes("dark");
      wrapper?.classList.toggle("layout-wrapper-dark", isDark);
      wrapper?.classList.toggle("layout-wrapper-light", !isDark);
    });
  }

  // Theme settings dropdown (app-config panel) opened from the header
  const settingsToggle = document.querySelector("#settings-toggle");
  settingsToggle?.addEventListener("click", (event) => {
    event.stopPropagation();
    document
      .querySelector(".layout-config")
      ?.classList.toggle("layout-config-active");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document
        .querySelector(".layout-config")
        ?.classList.remove("layout-config-active");
    }
  });

  // Subtle elevation of the sticky topbar once the page is scrolled
  const topbar = document.querySelector(".layout-topbar");
  if (topbar) {
    const updateTopbar = () =>
      topbar.classList.toggle("layout-topbar--scrolled", window.scrollY > 6);
    window.addEventListener("scroll", updateTopbar, { passive: true });
    updateTopbar();
  }

  // Component search in the header
  const searchInput = document.querySelector("#component-search");
  const searchResults = document.querySelector("#component-search-results");
  if (searchInput && searchResults) {
    let activeIndex = 0;
    const resultItems = () =>
      Array.from(searchResults.querySelectorAll(".search-result"));

    const setActive = (index) => {
      const items = resultItems();
      if (!items.length) return;
      activeIndex = (index + items.length) % items.length;
      items.forEach((item, i) =>
        item.classList.toggle("search-result--active", i === activeIndex)
      );
      items[activeIndex].scrollIntoView({ block: "nearest" });
    };

    const renderResults = (value) => {
      const query = (value || "").trim().toLowerCase();
      const matches = COMPONENTS.filter(
        (component) =>
          !query ||
          (component.name + " " + component.category + " " + component.description)
            .toLowerCase()
            .includes(query)
      );
      searchResults.innerHTML = matches.length
        ? matches
            .map(
              (component) =>
                `<a class="search-result" href="/#${component.path}" data-link>
                  <i class="iconify" data-icon="${component.icon}"></i>
                  <span>${component.name}</span>
                  <small>${component.category}</small>
                </a>`
            )
            .join("")
        : '<div class="search-empty">No components found</div>';
      searchResults.classList.add("open");
      setActive(0);
    };

    searchInput.addEventListener("focus", () => renderResults(searchInput.value));
    searchInput.addEventListener("input", () => renderResults(searchInput.value));
    searchInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive(activeIndex + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive(activeIndex - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        const item = resultItems()[activeIndex];
        if (item) {
          const href = item.getAttribute("href") || "";
          searchResults.classList.remove("open");
          searchInput.blur();
          window.location.hash = href.substring(href.indexOf("#"));
        }
      } else if (event.key === "Escape") {
        searchResults.classList.remove("open");
        searchInput.blur();
      }
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".topbar-search")) {
        searchResults.classList.remove("open");
      }
    });
    document.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.focus();
        searchInput.select?.();
      }
      if (event.key === "Escape") {
        searchResults.classList.remove("open");
      }
    });
  }

  // Sidebar: per-group counters, collapsible groups and the local filter
  const sidebar = document.querySelector(".layout-sidebar");
  if (sidebar) {
    const collapsedGroups = JSON.parse(
      localStorage.getItem("sidebarCollapsedGroups") || "{}"
    );

    sidebar.querySelectorAll(".menu-category").forEach((category) => {
      const items = category.nextElementSibling;
      if (!items || !items.classList.contains("menu-items")) return;

      const count = items.querySelectorAll(".nav__link").length;
      const badge = document.createElement("span");
      badge.className = "menu-count";
      badge.textContent = count;
      const chevron = category.querySelector(".menu-category__chevron");
      if (chevron) chevron.before(badge);
      else category.appendChild(badge);

      const label =
        category.querySelector(".menu-category__label")?.textContent.trim() ||
        "";
      if (collapsedGroups[label]) {
        category.classList.add("collapsed");
        items.hidden = true;
      }

      category.addEventListener("click", () => {
        const collapsed = category.classList.toggle("collapsed");
        items.hidden = collapsed;
        collapsedGroups[label] = collapsed;
        localStorage.setItem(
          "sidebarCollapsedGroups",
          JSON.stringify(collapsedGroups)
        );
      });
    });

    const sidebarFilter = sidebar.querySelector("#sidebar-search");
    sidebarFilter?.addEventListener("input", () => {
      const query = sidebarFilter.value.trim().toLowerCase();
      sidebar.querySelectorAll(".menu-items").forEach((items) => {
        let visible = 0;
        items.querySelectorAll(".nav__link").forEach((link) => {
          const match = !query || link.textContent.toLowerCase().includes(query);
          link.hidden = !match;
          if (match) visible++;
        });
        items.hidden = visible === 0;
        const category = items.previousElementSibling;
        if (category && category.classList.contains("menu-category")) {
          category.hidden = visible === 0;
          if (query) {
            category.classList.remove("collapsed");
          }
        }
      });
    });
  }

  // Event listener for the menu button
  let menuButton = document.querySelector(".menu-button");
  menuButton.onclick = function () {
    onMenuButtonClick();
  };

  // Event listener for the mask (overlay) when the menu is open
  let mask = document.querySelector(".layout-mask");
  mask.onclick = function () {
    hideMenu();
  };

  let previousPathname = removeSecondPartOfUrl(location.hash.replace("#", ""));

  window.addEventListener("hashchange", () => {
    setTimeout(() => {
      const newPathname = removeSecondPartOfUrl(location.hash.replace("#", ""));

      // console.log("Previous Pathname:", previousPathname);
      // console.log("New Pathname:", newPathname);

      if (newPathname !== previousPathname) {
        // console.log("Pathname Changed. Calling router()");
        router();
        previousPathname = newPathname;
      }
      // else {
      //   // console.log("Pathname not changed. Skipping router()");
      // }
    }, 100);
  });

  // Enable router on browser back or forward button
  window.addEventListener("load", () => {
    setTimeout(() => {
      // Hide the loader once content is loaded
      document.querySelector(".loader").style.display = "none";
    }, 1000);
  });

  // The stylesheet keeps <html> hidden to avoid a flash of unstyled content;
  // reveal the app as soon as the router is ready.
    // Initial router call (reveals the page once the view is rendered)
  router();
});
