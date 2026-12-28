// The showcase's CSS framework samples (#390): app/frameworks/bootstrap.html and
// bulma.html, loaded in iframes on /css-frameworks. Each page sets its
// framework's dark mode itself (`setDark`); this module wires the AnywhereUI
// side and the showcase: in an iframe with ?showcase=1 the sample follows the
// showcase's dark mode over postMessage, and it reports its height.

const CITIES = ["Belgrade", "Novi Sad", "Nis", "Kragujevac"];

/**
 * @param {{ setDark: (dark: boolean) => void, isDark: () => boolean }} framework
 */
export const runSample = async ({ setDark, isDark }) => {
  await customElements.whenDefined("any-dropdown");

  document.querySelector("#city").options = CITIES.map((label) => ({ label, value: label }));

  // the page's dark switch (the framework's own markup)
  const darkSwitch = document.querySelector("#dark-switch");
  darkSwitch.checked = isDark();
  darkSwitch.addEventListener("change", () => setDark(darkSwitch.checked));

  const state = document.querySelector("#state");
  const show = (text) => (state.textContent = text);
  document.querySelector("#city").addEventListener("valueChange", (event) => show(`City: ${event.detail.value}`));
  document.querySelector("#save").addEventListener("click", () => show("Create account clicked"));

  // the showcase sizes the iframe to the content (the body: the document is at
  // least as tall as the iframe)
  new ResizeObserver(() =>
    parent.postMessage({ type: "any-framework-sample-height", height: document.body.getBoundingClientRect().height }, "*")
  ).observe(document.body);

  const following = new URLSearchParams(location.search).get("showcase") === "1" && parent !== window;
  if (following) {
    window.addEventListener("message", (event) => {
      if (event.source !== parent || event.origin !== location.origin) return;
      if (event.data?.type !== "any-framework-sample-theme") return;
      setDark(event.data.dark);
      darkSwitch.checked = event.data.dark;
      parent.postMessage({ type: "any-framework-sample-themed" }, location.origin);
    });
    parent.postMessage({ type: "any-framework-sample-ready" }, location.origin);
  }
  document.body.dataset.ready = "true";
};
