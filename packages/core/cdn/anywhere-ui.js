/*!
 * AnywhereUI CDN entry (`dist/anywhere-ui/anywhere-ui.js`, the package's `unpkg` file).
 * The library ships ES2017+ only, so this classic script just loads the ES module
 * build next to it. Prefer `<script type="module" src=".../anywhere-ui.esm.js">`.
 */
(function () {
  var current = document.currentScript;
  var script = document.createElement("script");
  script.type = "module";
  script.src = current && current.src ? new URL("anywhere-ui.esm.js", current.src).href : "anywhere-ui.esm.js";
  script.setAttribute("data-stencil", "");
  if (current && current.parentNode) {
    current.parentNode.insertBefore(script, current.nextSibling);
  } else {
    document.head.appendChild(script);
  }
})();
