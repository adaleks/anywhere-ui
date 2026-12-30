const rebase = require("rebase");
const fs = require("fs-extra");
const path = require("path");
const replace = require("replace");

let subdir = process.argv[2] || "anywhere-ui-showcase";
// The production site is built at a release: its release notes read the upcoming
// changes from CHANGELOG.md on main (ReleaseNotes.js, `withLiveUnreleased`).
const LIVE_CHANGELOG = "https://raw.githubusercontent.com/adaleks/anywhere-ui/main/CHANGELOG.md";
const liveChangelog = process.argv.includes("--live-changelog");
const basePath = "/" + String(subdir).replace(/^\/+|\/+$/g, "") + "/";
console.log(process.cwd() + "/" + subdir);

// fs.removeSync(process.cwd() + '/' + subdir);
// fs.copySync(process.cwd() + '/www', subdir);

let files = ["index.html"];
files.forEach((filename) => {
  let path_to_file = process.cwd() + "/www/" + filename;
  let file = fs.readFileSync(path_to_file, "utf8");
  let replacements = {
    "^/(?!/)": "/" + subdir + "/",
    "^(?!/|http|https)": "/" + subdir + "/",
  };
  let rebased = rebase(file, {
    url: replacements,
    a: replacements,
    img: replacements,
    link: replacements,
    script: replacements,
  });
  rebased = rebased.replace(
    /<meta name="any-ui-base" content="[^"]*">/,
    `<meta name="any-ui-base" content="${basePath}">`
  );
  rebased = rebased.replace(
    /<meta name="any-ui-changelog-live" content="[^"]*">/,
    `<meta name="any-ui-changelog-live" content="${liveChangelog ? LIVE_CHANGELOG : ""}">`
  );
  fs.writeFileSync(path_to_file, rebased);
  if (filename === "index.html") {
    // GitHub Pages serves 404.html for deep links; boot the SPA from there.
    fs.writeFileSync(process.cwd() + "/www/404.html", rebased);
  }
});

// replace({
//   regex: '@import "',
//   replacement: '@import "/' + subdir + "",
//   paths: [process.cwd() + "/www/" + "app/components/app-config.js"],
//   recursive: true,
//   silent: true,
// });
