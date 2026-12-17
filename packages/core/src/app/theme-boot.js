/* Boot-time theme application.
 *
 * Runs as a blocking script in <head> after app.css, before the first paint, so
 * the persisted color theme, custom primary color, design theme and typography
 * style are already in place when the shell becomes visible (no color flash on
 * reload). The runtime settings panel re-applies the same values when the user
 * changes them.
 */
(function () {
  var STORAGE = {
    theme: "anywhereTheme",
    primary: "anywherePrimaryColor",
    design: "anywhereDesign",
    style: "anywhereStyle",
  };

  var PRIMARY_TOKENS = [
    "--primaryColor",
    "--primary-color",
    "--primary-color-text",
    "--primaryColorRGBValue",
    "--primaryDarkColor",
    "--primaryDarkColorRGBValue",
    "--primaryDarkerColor",
    "--primaryDarkerColorRGBValue",
    "--primary-color-h",
    "--primary-color-s",
    "--primary-color-l",
    "--primaryTextColor",
    "--highlight-text-color",
    "--highlightColorText",
  ];

  var clamp = function (value, min, max) {
    return Math.min(Math.max(value, min), max);
  };

  var hexToRgb = function (hex) {
    var value = String(hex || "").replace("#", "");
    var full =
      value.length === 3
        ? value
            .split("")
            .map(function (char) {
              return char + char;
            })
            .join("")
        : value;
    return {
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
    };
  };

  var rgbToHsl = function (rgb) {
    var red = rgb.r / 255;
    var green = rgb.g / 255;
    var blue = rgb.b / 255;
    var max = Math.max(red, green, blue);
    var min = Math.min(red, green, blue);
    var lightness = (max + min) / 2;
    if (max === min) return { h: 0, s: 0, l: lightness * 100 };
    var delta = max - min;
    var saturation =
      lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    var hue;
    if (max === red) hue = (green - blue) / delta + (green < blue ? 6 : 0);
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    return {
      h: hue * 60,
      s: saturation * 100,
      l: lightness * 100,
    };
  };

  var hslToHex = function (h, s, l) {
    var hue = ((h % 360) + 360) % 360;
    var saturation = clamp(s, 0, 100) / 100;
    var lightness = clamp(l, 0, 100) / 100;
    var chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
    var x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
    var m = lightness - chroma / 2;
    var red = 0;
    var green = 0;
    var blue = 0;
    if (hue < 60) { red = chroma; green = x; }
    else if (hue < 120) { red = x; green = chroma; }
    else if (hue < 180) { green = chroma; blue = x; }
    else if (hue < 240) { green = x; blue = chroma; }
    else if (hue < 300) { red = x; blue = chroma; }
    else { red = chroma; blue = x; }

    var channel = function (value) {
      return Math.round((value + m) * 255)
        .toString(16)
        .padStart(2, "0");
    };
    return "#" + channel(red) + channel(green) + channel(blue);
  };

  var luminance = function (rgb) {
    var channel = function (value) {
      var normalized = value / 255;
      return normalized <= 0.03928
        ? normalized / 12.92
        : Math.pow((normalized + 0.055) / 1.055, 2.4);
    };
    return (
      0.2126 * channel(rgb.r) +
      0.7152 * channel(rgb.g) +
      0.0722 * channel(rgb.b)
    );
  };

  var read = function (key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  };

  var set = function (name, value) {
    document.documentElement.style.setProperty(name, value);
  };

  var applyPrimary = function (hex) {
    if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return;

    var rgb = hexToRgb(hex);
    var hsl = rgbToHsl(rgb);
    var dark = hslToHex(hsl.h, hsl.s, clamp(hsl.l * 0.8, 8, 92));
    var darker = hslToHex(hsl.h, hsl.s, clamp(hsl.l * 0.62, 5, 88));
    var darkRgb = hexToRgb(dark);
    var darkerRgb = hexToRgb(darker);
    var colorLuminance = luminance(rgb);
    var contrastWithWhite = 1.05 / (colorLuminance + 0.05);
    var contrastWithBlack = (colorLuminance + 0.05) / 0.05;
    var textColor = contrastWithBlack >= contrastWithWhite ? "#212529" : "#ffffff";

    set("--primaryColor", hex);
    set("--primary-color", hex);
    set("--primaryColorRGBValue", rgb.r + ", " + rgb.g + ", " + rgb.b);
    set("--primaryDarkColor", dark);
    set(
      "--primaryDarkColorRGBValue",
      darkRgb.r + ", " + darkRgb.g + ", " + darkRgb.b
    );
    set("--primaryDarkerColor", darker);
    set(
      "--primaryDarkerColorRGBValue",
      darkerRgb.r + ", " + darkerRgb.g + ", " + darkerRgb.b
    );
    set("--primary-color-h", hsl.h.toFixed(1));
    set("--primary-color-s", hsl.s.toFixed(1) + "%");
    set("--primary-color-l", hsl.l.toFixed(1) + "%");
    set("--primaryTextColor", textColor);
    set("--primary-color-text", textColor);
    set("--highlight-text-color", textColor);
    set("--highlightColorText", textColor);
  };

  var root = document.documentElement;

  var theme = read(STORAGE.theme);
  if (theme) root.setAttribute("data-theme", theme);

  var design = read(STORAGE.design);
  if (design && design !== "default") root.setAttribute("data-design", design);

  var style = read(STORAGE.style);
  if (style === "compact") root.classList.add("style-compact");
  else if (style === "editorial") root.classList.add("style-editorial");

  var primary = read(STORAGE.primary);
  if (primary) applyPrimary(primary);

  // Device mode chosen in the settings panel; the components read it from
  // window.AnywhereUI.config when they load (a URL parameter still wins).
  var deviceMode = read("anywhereDeviceMode");
  if (deviceMode === "auto" || deviceMode === "mobile" || deviceMode === "desktop") {
    window.AnywhereUI = window.AnywhereUI || {};
    var preset = window.AnywhereUI.config || {};
    preset.deviceMode = deviceMode;
    window.AnywhereUI.config = preset;
  }

  // Embed mode (the device preview iframe): only the demos are shown, and the
  // frame simulates the safe-area insets of the previewed device.
  var params = new URLSearchParams(window.location.search);
  if (params.get("embed") === "1") {
    root.classList.add("embed-mode");
    ["top", "right", "bottom", "left"].forEach(function (side) {
      var value = Number(params.get("safe-" + side));
      if (value > 0) {
        set(
          "--anySafeArea" + side.charAt(0).toUpperCase() + side.slice(1),
          value + "px"
        );
      }
    });
  }

  window.AnywhereThemeBoot = {
    applyPrimary: applyPrimary,
    tokens: PRIMARY_TOKENS,
  };
})();
