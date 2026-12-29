# Changelog

## [v1.0.1](https://github.com/adaleks/anywhere-ui/tree/v1.0.1) (29/12/2026)

 **Fixed Bugs:**

- @anywhere-ui/core 1.0.0 failed to publish [#436](https://github.com/adaleks/anywhere-ui/issues/436)

---

## [v1.0.0](https://github.com/adaleks/anywhere-ui/tree/v1.0.0) (29/12/2026)

 **Implemented New Features and Enhancements:**

- deviceMode "auto" as the default [#385](https://github.com/adaleks/anywhere-ui/issues/385)
- Remove the APIs deprecated in 0.13.0 [#386](https://github.com/adaleks/anywhere-ui/issues/386)

 **Documentations:**

- Write down the API freeze and semver policy [#387](https://github.com/adaleks/anywhere-ui/issues/387)

---

## [v0.13.0](https://github.com/adaleks/anywhere-ui/tree/v0.13.0) (28/12/2026)

 **Implemented New Features and Enhancements:**

- Shadow DOM for InputText, InputNumber and InputTextarea (hydrate with children in every framework) [#340](https://github.com/adaleks/anywhere-ui/issues/340)
- API audit before 1.0: inventory of props, events, methods and parts [#380](https://github.com/adaleks/anywhere-ui/issues/380)
- One event naming convention, old names deprecated [#381](https://github.com/adaleks/anywhere-ui/issues/381)
- Deprecate the old any-* CSS part aliases [#382](https://github.com/adaleks/anywhere-ui/issues/382)
- Public seed tokens that the CSS framework integrations map to [#388](https://github.com/adaleks/anywhere-ui/issues/388)
- Tailwind CSS integration (v4 and v3) [#389](https://github.com/adaleks/anywhere-ui/issues/389)
- Bootstrap 5.3 and Bulma 1.x integration [#390](https://github.com/adaleks/anywhere-ui/issues/390)
- Password component [#391](https://github.com/adaleks/anywhere-ui/issues/391)
- Consistent method and prop names, shared props on every component [#394](https://github.com/adaleks/anywhere-ui/issues/394)
- Showcase: New / Updated / Deprecated badges and a per-page changes list [#407](https://github.com/adaleks/anywhere-ui/issues/407)
- Migration codemod: `npx @anywhere-ui/migrate` and `ng update` for 0.13 → 1.0 [#410](https://github.com/adaleks/anywhere-ui/issues/410)

 **Fixed Bugs:**

- Mark the ES module build output as type module (Node MODULE_TYPELESS_PACKAGE_JSON warning) [#341](https://github.com/adaleks/anywhere-ui/issues/341)
- Verify React /next with slotted children in InputText, InputNumber and InputTextarea [#342](https://github.com/adaleks/anywhere-ui/issues/342)
- Iconify icons do not render in Menu, ContextMenu, Menubar and Breadcrumb [#383](https://github.com/adaleks/anywhere-ui/issues/383)
- Form controls: DatePicker is not form-associated; Listbox and RadioGroup validation props [#395](https://github.com/adaleks/anywhere-ui/issues/395)

 **Documentations:**

- Migrating to 1.0 guide [#384](https://github.com/adaleks/anywhere-ui/issues/384)

---

## [v0.12.0](https://github.com/adaleks/anywhere-ui/tree/v0.12.0) (25/12/2026)

 **Implemented New Features and Enhancements:**

- Bindings: update Stencil output targets and frameworks, React 19 usage without wrappers [#308](https://github.com/adaleks/anywhere-ui/issues/308)
- Server-side rendering for Next.js, Nuxt, Angular SSR and SvelteKit [#309](https://github.com/adaleks/anywhere-ui/issues/309)
- Mobile mode: Drawer, Popover and Tooltip [#324](https://github.com/adaleks/anywhere-ui/issues/324)
- Mobile mode: Menu, Menubar and ContextMenu [#325](https://github.com/adaleks/anywhere-ui/issues/325)
- Mobile mode: TabView, Accordion and Breadcrumb [#326](https://github.com/adaleks/anywhere-ui/issues/326)
- Mobile mode: DataTable and Paginator [#327](https://github.com/adaleks/anywhere-ui/issues/327)
- Mobile mode: Tree and VirtualScroller [#328](https://github.com/adaleks/anywhere-ui/issues/328)
- Mobile mode: Toast, Badge, Tag, Chip, Skeleton, ProgressBar and RippleEffect [#329](https://github.com/adaleks/anywhere-ui/issues/329)
- AutoComplete: multiple selection with chips and a dropdown button [#330](https://github.com/adaleks/anywhere-ui/issues/330)
- Form controls submit through ElementInternals [#333](https://github.com/adaleks/anywhere-ui/issues/333)
- CI: repeat the e2e tests a PR changes to catch timing bugs before main [#360](https://github.com/adaleks/anywhere-ui/issues/360)
- Tests: a slow-frames e2e mode to expose deferred-step races [#362](https://github.com/adaleks/anywhere-ui/issues/362)

 **Fixed Bugs:**

- Dialog shows an empty footer [#345](https://github.com/adaleks/anywhere-ui/issues/345)
- Documented CSS parts are not rendered (Menu, Breadcrumb, Menubar, Listbox) [#350](https://github.com/adaleks/anywhere-ui/issues/350)
- AutoComplete: mobile search loses the first key typed from a hardware keyboard [#358](https://github.com/adaleks/anywhere-ui/issues/358)
- DatePicker: keyboard focus and mobile tap depend on frame timing [#361](https://github.com/adaleks/anywhere-ui/issues/361)
- Overlay open focus and TabView arrow keys lose the focus on slow frames [#365](https://github.com/adaleks/anywhere-ui/issues/365)
- Fix the overlay reopen, Menubar submenu, DataTable editor focus and mobile Menu scroll races [#367](https://github.com/adaleks/anywhere-ui/issues/367)
- RippleEffect ink is hidden under reduced motion and invisible on light surfaces [#372](https://github.com/adaleks/anywhere-ui/issues/372)

 **Documentations:**

- Showcase: release notes page, home page and README for 0.12 [#374](https://github.com/adaleks/anywhere-ui/issues/374)
- Release notes page follows CHANGELOG.md for every version [#376](https://github.com/adaleks/anywhere-ui/issues/376)

## [v0.11.0](https://github.com/adaleks/anywhere-ui/tree/v0.11.0) (21/12/2026)

 **Implemented New Features and Enhancements:**

- Keep showcase components out of the published packages [#286](https://github.com/adaleks/anywhere-ui/issues/286)
- Drop the ES5 build and add a package size budget [#287](https://github.com/adaleks/anywhere-ui/issues/287)
- Mobile mode: Checkbox, RadioButton, InputSwitch and InputNumber [#289](https://github.com/adaleks/anywhere-ui/issues/289)
- Mobile mode: SelectButton, ToggleButton and Slider [#290](https://github.com/adaleks/anywhere-ui/issues/290)
- Mobile mode: Listbox and MultiSelect bottom sheet [#291](https://github.com/adaleks/anywhere-ui/issues/291)
- Mobile mode: AutoComplete full-screen search [#292](https://github.com/adaleks/anywhere-ui/issues/292)
- Mobile mode: DatePicker bottom sheet [#293](https://github.com/adaleks/anywhere-ui/issues/293)
- Replace lodash with small local helpers [#294](https://github.com/adaleks/anywhere-ui/issues/294)
- Examples: full-width playground for cross-framework parity testing [#300](https://github.com/adaleks/anywhere-ui/issues/300)
- Listbox: ARIA listbox pattern and keyboard navigation [#306](https://github.com/adaleks/anywhere-ui/issues/306)
- Angular: standalone, provideAnywhereUI(), zoneless and Signal Forms support [#307](https://github.com/adaleks/anywhere-ui/issues/307)
- Mobile sheet: drag to resize between the initial and the full height [#318](https://github.com/adaleks/anywhere-ui/issues/318)

 **Fixed Bugs:**

- Angular: AnywhereUiModule declares only 18 of the 42 generated proxies [#302](https://github.com/adaleks/anywhere-ui/issues/302)
- Angular: proxy @Output emitters never emit [#303](https://github.com/adaleks/anywhere-ui/issues/303)
- ConfirmDialog has no styleClass/anyStyle and Badge has no dot prop, but the examples offer them [#304](https://github.com/adaleks/anywhere-ui/issues/304)
- Button: :host height 100% stretches the button inside flex parents [#305](https://github.com/adaleks/anywhere-ui/issues/305)
- Config, device mode and toast are not shared between the lazy and dist/components builds [#310](https://github.com/adaleks/anywhere-ui/issues/310)
- Svelte wrappers drop the initial value of props they do not list [#312](https://github.com/adaleks/anywhere-ui/issues/312)
- Examples: the picked DatePicker date is cleared in the React and Svelte chapters [#315](https://github.com/adaleks/anywhere-ui/issues/315)

---

## [v0.10.0](https://github.com/adaleks/anywhere-ui/tree/v0.10.0) (19/12/2026)

 **Implemented New Features and Enhancements:**

- DataTable P1 (post-0.9.0): large data, editing and layout [#231](https://github.com/adaleks/anywhere-ui/issues/231)
- DatePicker P1 (post-0.9.0): multiple months, week numbers and templates [#232](https://github.com/adaleks/anywhere-ui/issues/232)
- Mobile mode foundation: deviceMode resolver, config and host attribute [#255](https://github.com/adaleks/anywhere-ui/issues/255)
- Mobile design tokens and touch primitives [#256](https://github.com/adaleks/anywhere-ui/issues/256)
- Bottom sheet and full-screen presentations for overlays [#257](https://github.com/adaleks/anywhere-ui/issues/257)
- Showcase device preview for phone and tablet [#258](https://github.com/adaleks/anywhere-ui/issues/258)
- Mobile mode test, audit and documentation rules [#259](https://github.com/adaleks/anywhere-ui/issues/259)
- Mobile mode pilot: Button, InputText and InputTextarea [#260](https://github.com/adaleks/anywhere-ui/issues/260)
- Mobile mode pilot: Dropdown with a bottom sheet [#261](https://github.com/adaleks/anywhere-ui/issues/261)
- Mobile mode pilot: Dialog full-screen and bottom sheet [#262](https://github.com/adaleks/anywhere-ui/issues/262)
- DataTable P1.1: lazy data, controlled state, persistence, multi-sort and range filters [#272](https://github.com/adaleks/anywhere-ui/issues/272)
- DataTable P1.2: row events, range/cell selection, expansion, grouping, row reorder and grid keyboard [#273](https://github.com/adaleks/anywhere-ui/issues/273)
- DataTable P1.3: column resize, reorder, pinning and grouped headers [#274](https://github.com/adaleks/anywhere-ui/issues/274)
- DataTable P1.4: inline cell and row editing with editors and validation [#275](https://github.com/adaleks/anywhere-ui/issues/275)
- DataTable P1.5: virtual scrolling, CSV export and print [#276](https://github.com/adaleks/anywhere-ui/issues/276)

---

## [v0.9.0](https://github.com/adaleks/anywhere-ui/tree/v0.9.0) (16/12/2026)

 **Implemented New Features and Enhancements:**

- DataTable P0: table completeness for 0.9.0 [#206](https://github.com/adaleks/anywhere-ui/issues/206)
- DatePicker P0: time, month/year, inline and keyboard [#211](https://github.com/adaleks/anywhere-ui/issues/211)
- Svelte wrapper parity for all 0.8 components [#233](https://github.com/adaleks/anywhere-ui/issues/233)
- Form validation and helper text states across input components [#234](https://github.com/adaleks/anywhere-ui/issues/234)
- Add AutoComplete / Combobox component [#235](https://github.com/adaleks/anywhere-ui/issues/235)
- Add SelectButton and ToggleButton components [#246](https://github.com/adaleks/anywhere-ui/issues/246)
- Add Slider component [#247](https://github.com/adaleks/anywhere-ui/issues/247)
- Add Tag and Chip components [#248](https://github.com/adaleks/anywhere-ui/issues/248)

---

## [v0.8.0](https://github.com/adaleks/anywhere-ui/tree/v0.8.0) (14/12/2026)

 **Implemented New Features and Enhancements:**

- Add Paginator component [#197](https://github.com/adaleks/anywhere-ui/issues/197)
- Add DataTable component [#198](https://github.com/adaleks/anywhere-ui/issues/198)
- Add DatePicker component [#199](https://github.com/adaleks/anywhere-ui/issues/199)
- Add Tree component [#200](https://github.com/adaleks/anywhere-ui/issues/200)
- Add Accordion and AccordionPanel components [#201](https://github.com/adaleks/anywhere-ui/issues/201)
- Add ConfirmDialog component [#202](https://github.com/adaleks/anywhere-ui/issues/202)
- Add Skeleton and ProgressBar loading components [#203](https://github.com/adaleks/anywhere-ui/issues/203)
- Polish: executable demo code and shared overlay behavior [#210](https://github.com/adaleks/anywhere-ui/issues/210)
- Integrate @anywhere-ui/flex 1.6.0 [#213](https://github.com/adaleks/anywhere-ui/issues/213)

---

## [v0.7.0](https://github.com/adaleks/anywhere-ui/tree/v0.7.0) (12/12/2026)

 **Implemented New Features and Enhancements:**

- Build the shared overlay foundation [#174](https://github.com/adaleks/anywhere-ui/issues/174)
- Add Dialog and Drawer components [#175](https://github.com/adaleks/anywhere-ui/issues/175)
- Add Tooltip and Popover components [#176](https://github.com/adaleks/anywhere-ui/issues/176)
- Add Menu, Menubar, Breadcrumb and ContextMenu [#177](https://github.com/adaleks/anywhere-ui/issues/177)
- Add Toast component and message API [#178](https://github.com/adaleks/anywhere-ui/issues/178)
- Accessibility contract for overlay and navigation components [#179](https://github.com/adaleks/anywhere-ui/issues/179)

 **Fixed Bugs:**

- Showcase mobile layout: fix overflow and responsive docs [#190](https://github.com/adaleks/anywhere-ui/issues/190)

 **Documentations:**

- Docs and examples for the 0.7.0 components [#180](https://github.com/adaleks/anywhere-ui/issues/180)

---

## [v0.6.0](https://github.com/adaleks/anywhere-ui/tree/v0.6.0) (10/12/2026)

 **Implemented New Features and Enhancements:**

- Show Svelte on the showcase home page [#162](https://github.com/adaleks/anywhere-ui/issues/162)
- Keep examples versions in sync with core [#163](https://github.com/adaleks/anywhere-ui/issues/163)
- Expose all component props and events in the examples [#164](https://github.com/adaleks/anywhere-ui/issues/164)
- Add automated interaction checks for the examples playgrounds [#168](https://github.com/adaleks/anywhere-ui/issues/168)

 **Fixed Bugs:**

- InputNumber crashes with a null locale [#169](https://github.com/adaleks/anywhere-ui/issues/169)
- InputSwitch can toggle twice on a single click [#170](https://github.com/adaleks/anywhere-ui/issues/170)

---

## [v0.5.0](https://github.com/adaleks/anywhere-ui/tree/v0.5.0) (08/12/2026)

 **Implemented New Features and Enhancements:**

- Core PT engine: config, merge helpers and types [#147](https://github.com/adaleks/anywhere-ui/issues/147)
- Unstyled mode: reset stylesheet, externalStyles and CSS parts [#148](https://github.com/adaleks/anywhere-ui/issues/148)
- Apply PT sections to all components [#149](https://github.com/adaleks/anywhere-ui/issues/149)
- Docs, showcase and examples for unstyled/PT [#150](https://github.com/adaleks/anywhere-ui/issues/150)
- Unstyled mode and Pass Through (PT) API [#151](https://github.com/adaleks/anywhere-ui/issues/151)
- Live Pass Through demos for all components [#157](https://github.com/adaleks/anywhere-ui/issues/157)

---

## [v0.4.0](https://github.com/adaleks/anywhere-ui/tree/v0.4.0) (07/12/2026)

 **Implemented New Features and Enhancements:**

- MultiSelect Component [#38](https://github.com/adaleks/anywhere-ui/issues/38)
- Filtering and Multiple Selection in Listbox component [#39](https://github.com/adaleks/anywhere-ui/issues/39)
- Svelte bindings package with full wrapper components [#40](https://github.com/adaleks/anywhere-ui/issues/40)
- Overlay Component [#61](https://github.com/adaleks/anywhere-ui/issues/61)
- Translation API for easier i18n in AnywhereUI [#62](https://github.com/adaleks/anywhere-ui/issues/62)
- Migrate to Stencil v4 [#63](https://github.com/adaleks/anywhere-ui/issues/63)
- Dropdown Component - Filtering [#68](https://github.com/adaleks/anywhere-ui/issues/68)
- Listbox Component - Grouping [#69](https://github.com/adaleks/anywhere-ui/issues/69)
- Upgrade to Stencil 4.45, Angular 22, React 19, Vue 3.5 and Node 26 [#88](https://github.com/adaleks/anywhere-ui/issues/88)
- Migrate the spec test suite from Jest to Vitest [#91](https://github.com/adaleks/anywhere-ui/issues/91)
- Migrate e2e tests from Stencil's Puppeteer runner to @stencil/playwright [#96](https://github.com/adaleks/anywhere-ui/issues/96)
- Generate the changelog Unreleased section from the open milestone [#98](https://github.com/adaleks/anywhere-ui/issues/98)
- Migrate the remaining showcase pages to the app-doc structure [#101](https://github.com/adaleks/anywhere-ui/issues/101)
- Add the Listbox grouping demo and document the overlay component [#102](https://github.com/adaleks/anywhere-ui/issues/102)
- Modernize the showcase landing page and docs shell [#115](https://github.com/adaleks/anywhere-ui/issues/115)
- Add showcase theme settings: primary colors, surfaces, design themes and typography [#116](https://github.com/adaleks/anywhere-ui/issues/116)
- Add framework example projects under packages/examples [#128](https://github.com/adaleks/anywhere-ui/issues/128)
- API table first column should use the theme primary color [#137](https://github.com/adaleks/anywhere-ui/issues/137)
- Interactive examples playground and GitHub Pages deployment [#142](https://github.com/adaleks/anywhere-ui/issues/142)

 **Fixed Bugs:**

- Fix component crashes, leaks and missing guards [#89](https://github.com/adaleks/anywhere-ui/issues/89)
- Fix showcase app blank page and Sass deprecation noise [#90](https://github.com/adaleks/anywhere-ui/issues/90)
- Fix deploy workflow: expired PAT and npm 6 shadowing the workflow npm [#97](https://github.com/adaleks/anywhere-ui/issues/97)
- MultiSelect showcase page returns 404 on GitHub Pages (case-sensitive path) [#113](https://github.com/adaleks/anywhere-ui/issues/113)
- Fix showcase boot flash (shell, theme and primary color) [#119](https://github.com/adaleks/anywhere-ui/issues/119)
- Fix landing dropdown clipped by the hero section [#122](https://github.com/adaleks/anywhere-ui/issues/122)
- InputNumber spinner buttons do not emit valueChange [#131](https://github.com/adaleks/anywhere-ui/issues/131)
- MultiSelect and TabView showcase pages have no icons [#134](https://github.com/adaleks/anywhere-ui/issues/134)

 **Documentations:**

- Improve showcase site components documentation and examples [#53](https://github.com/adaleks/anywhere-ui/issues/53)
- Document repository workflow and remotes in AGENTS.md [#92](https://github.com/adaleks/anywhere-ui/issues/92)
- Refresh the Get Started guide for the current stack [#103](https://github.com/adaleks/anywhere-ui/issues/103)
- Documentation consistency pass across the showcase pages [#104](https://github.com/adaleks/anywhere-ui/issues/104)
- Improve the root README and refresh the showcase screenshots [#125](https://github.com/adaleks/anywhere-ui/issues/125)

## [v0.3.0](https://github.com/adaleks/anywhere-ui/tree/v0.3.0) (12/02/2023)

 **Implemented New Features and Enhancements:**

- InputNumber Component [#37](https://github.com/adaleks/anywhere-ui/issues/37)
- InputTextarea Component [#35](https://github.com/adaleks/anywhere-ui/issues/35)

 **Fixed Bugs:**

- InputNumber horizontal mode wrong height  [#47](https://github.com/adaleks/anywhere-ui/issues/47)

---

## [v0.2.1](https://github.com/adaleks/anywhere-ui/tree/v0.2.1) (27/02/2022)

 **Documentations:**

- Update README documentations across the packages [#32](https://github.com/adaleks/anywhere-ui/issues/32)

---

## [v0.2.0](https://github.com/adaleks/anywhere-ui/tree/v0.2.0) (22/02/2022)

 **Implemented New Features and Enhancements:**

- RadioButton Component [#24](https://github.com/adaleks/anywhere-ui/issues/24)
- InputSwitch Component [#23](https://github.com/adaleks/anywhere-ui/issues/23)
- RippleEffect Component [#20](https://github.com/adaleks/anywhere-ui/issues/20)
- Badge Component [#16](https://github.com/adaleks/anywhere-ui/issues/16)
- Button Component [#15](https://github.com/adaleks/anywhere-ui/issues/15)
- TabView Component [#13](https://github.com/adaleks/anywhere-ui/issues/13)

---

## [v0.1.1](https://github.com/adaleks/anywhere-ui/tree/v0.1.1) (15/10/2021)

 **Fixed Bugs:**

- Do not use web worker in VirtualScroller component [#8](https://github.com/adaleks/anywhere-ui/issues/8)

---

## [v0.1.0](https://github.com/adaleks/anywhere-ui/tree/v0.1.0) (15/10/2021)

 **Implemented New Features and Enhancements:**

- VirtualScroller Component [#5](https://github.com/adaleks/anywhere-ui/issues/5)
- DropDown component [#4](https://github.com/adaleks/anywhere-ui/issues/4)
- ListBox Component [#3](https://github.com/adaleks/anywhere-ui/issues/3)
- CheckBox Component [#2](https://github.com/adaleks/anywhere-ui/issues/2)
- InputText Component [#1](https://github.com/adaleks/anywhere-ui/issues/1)
