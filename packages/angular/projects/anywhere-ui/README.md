# @anywhere-ui/angular

Angular bindings for [AnywhereUI](https://github.com/adaleks/anywhere-ui). The package wraps every Web Component as a standalone Angular component with typed inputs, and adds value accessors for template-driven, reactive and Signal Forms. It supports standalone (`provideAnywhereUI()`) and NgModule (`AnywhereUiModule`) apps.

## Documentation

- [Component showcase and API docs](https://adaleks.github.io/anywhere-ui-showcase-production/)
- [Interactive Angular examples](https://adaleks.github.io/anywhere-ui-examples-production/angular/)

## Install

```bash
npm install @anywhere-ui/angular @anywhere-ui/core
```

Angular 22 or newer is supported.

## Styles

Add the core stylesheet to the `styles` array in `angular.json`:

```json
{
  "build": {
    "options": {
      "styles": [
        "node_modules/@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css"
      ]
    }
  },
  "test": {
    "styles": [
      "node_modules/@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css"
    ]
  }
}
```

## Usage

The wrappers are **standalone components** built on the `dist/components` build of
`@anywhere-ui/core`: a component registers itself when its wrapper is loaded, so no loader runs at
startup. Both setups below work in zoneless apps (the Angular default) and with Zone.js.

### Standalone (recommended)

```ts
// main.ts
import { bootstrapApplication } from "@angular/platform-browser";
import { provideAnywhereUI } from "@anywhere-ui/angular";
import { App } from "./app/app";

bootstrapApplication(App, {
  providers: [provideAnywhereUI({ deviceMode: "auto" })],
});
```

Import the components a template uses and, for forms, their value accessor:

```ts
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AnyButton, AnyCheckbox, BooleanValueAccessor } from "@anywhere-ui/angular";

@Component({
  selector: "app-root",
  imports: [FormsModule, AnyButton, AnyCheckbox, BooleanValueAccessor],
  template: `
    <any-checkbox label="Accept terms" [(ngModel)]="accepted"></any-checkbox>
    <any-button label="Save" (aOnClick)="save()"></any-button>
  `,
})
export class App {
  accepted = false;
  save() {}
}
```

A standalone component can also import `AnywhereUiModule` to get every component and value accessor
at once.

### NgModule

```ts
import { NgModule } from "@angular/core";
import { BrowserModule } from "@angular/platform-browser";
import { AnywhereUiModule } from "@anywhere-ui/angular";

import { AppComponent } from "./app.component";

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, AnywhereUiModule.forRoot()],
  bootstrap: [AppComponent],
})
export class AppModule {}
```

`AnywhereUiModule` imports and exports every component and value accessor. `forRoot(config)` applies
the configuration through `provideAnywhereUI(config)`; feature modules import the plain
`AnywhereUiModule`.

## Forms

The value accessors connect the form components to template-driven forms (`ngModel`), reactive
forms (`formControl`, `formControlName`) and Signal Forms (`[formField]` from
`@angular/forms/signals`):

| Value accessor         | Components                                                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `TextValueAccessor`    | `any-input-text`, `any-input-textarea`, `any-password`, `any-input-mask`, `any-input-otp`                                                                          |
| `NumericValueAccessor` | `any-input-number`                                                                                                                                                 |
| `BooleanValueAccessor` | `any-checkbox`, `any-input-switch`, `any-toggle-button`                                                                                                            |
| `SelectValueAccessor`  | `any-dropdown`, `any-multiselect`, `any-listbox`, `any-autocomplete`, `any-date-picker`, `any-select-button`, `any-slider`, `any-rating`, `any-radio-group`, `any-virtual-scroller` |
| `RadioValueAccessor`   | `any-radio-button`                                                                                                                                                 |

```ts
import { Component, signal } from "@angular/core";
import { form, FormField } from "@angular/forms/signals";
import { AnyInputText, TextValueAccessor } from "@anywhere-ui/angular";

@Component({
  selector: "app-profile",
  imports: [FormField, AnyInputText, TextValueAccessor],
  template: `<any-input-text [formField]="profile.name"></any-input-text>`,
})
export class Profile {
  readonly profile = form(signal({ name: "" }));
}
```

Use `ngModel`, a form control or `[formField]` for two-way binding. `[(value)]` is not supported:
`valueChange` is a DOM `CustomEvent`, so the bound variable would receive the event, not the value.

## Events

Bind events in the template. The handler receives the component's `CustomEvent`, with the payload
in `$event.detail`:

```html
<any-button label="Save" (aOnClick)="save()"></any-button>
<any-date-picker [visible]="dateOpen" (visibleChange)="dateOpen = $event.detail"></any-date-picker>
```

The wrappers' `@Output` emitters are not emitted: for a template binding Angular already listens to
the DOM event, and an emitting output would call every handler twice. To listen from code, subscribe
to the element:

```ts
import { ElementRef, afterNextRender, viewChild } from "@angular/core";
import { fromEvent } from "rxjs";

export class Filters {
  readonly city = viewChild.required("city", { read: ElementRef });

  constructor() {
    afterNextRender(() => {
      fromEvent<CustomEvent>(this.city().nativeElement, "valueChange").subscribe((event) => {
        console.log(event.detail);
      });
    });
  }
}
```

## Global config and runtime helpers

`provideAnywhereUI(config)` (or `AnywhereUiModule.forRoot(config)`) accepts the global AnywhereUI
config:

```ts
provideAnywhereUI({ rippleEffect: false, deviceMode: "auto" });
```

| Config         | Type    | Default   | Description                                             |
| -------------- | ------- | --------- | ------------------------------------------------------- |
| `rippleEffect` | boolean | `true`    | Adds the ripple effect to the components.               |
| `unstyled`     | boolean | `false`   | Disables component styling so you can supply your own.  |
| `pt`           | object  | —         | Global Pass Through options keyed by component section. |
| `deviceMode`   | string  | `desktop` | `auto`, `mobile` or `desktop` presentation.             |

`setupConfig`, `setDeviceMode`, `setMobileBreakpoint`, `adoptStyles` and `toast` are exported by
`@anywhere-ui/angular` as well. Import them from here so the app carries one copy of the components
runtime; the same functions from `@anywhere-ui/core` act on the same page-wide state, but add the
core's lazy-loading runtime to the bundle.

```ts
import { setDeviceMode, toast } from "@anywhere-ui/angular";

setDeviceMode("mobile");
toast.show({ severity: "success", summary: "Saved" });
```

## Tailwind CSS

With Tailwind CSS v4, import `@anywhere-ui/core/css/tailwind.css` after `tailwindcss` in your
stylesheet and the components take your theme's primary color, surfaces, radius and dark mode (v3:
the `@anywhere-ui/core/tailwind` plugin); `bg-any-primary`, `rounded-any`, `part-root:` and the other
utilities work in your markup. For Tailwind classes in Pass Through options, bring the stylesheet into
the components once, in the browser:

```ts
import { adoptStyles } from "@anywhere-ui/angular";

// main.ts, after bootstrapApplication(): the global stylesheet (styles.css) the build links
adoptStyles(...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'));
```

See the [core README](https://github.com/adaleks/anywhere-ui/tree/main/packages/core#tailwind-css)
and the [Tailwind CSS page](https://adaleks.github.io/anywhere-ui-showcase-production/tailwind).

## Overlays

Dropdown, MultiSelect and DatePicker expose a controlled `visible` input and emit `visibleChange`;
they also have `open()` / `close()` methods:

```html
<any-dropdown
  [visible]="frameworkOpen"
  (visibleChange)="frameworkOpen = $event.detail"
  placeholder="Select a framework"
></any-dropdown>
<any-date-picker
  [visible]="dateOpen"
  (visibleChange)="dateOpen = $event.detail"
></any-date-picker>
```

`showAnimation` and `hideAnimation` accept the shared animation names (default
`fadeScaleIn` / `fadeScaleOut`).

## Server-side rendering (Angular SSR)

`@anywhere-ui/angular/ssr` renders the components on the server, as Declarative Shadow DOM, so the
page looks right before any JavaScript runs; with `provideClientHydration()` Angular hydrates it
and the wrappers work as usual. It needs `@angular/ssr` (`ng add @angular/ssr`). Add the provider
to the server config and pass the rendered page through `renderAnywhereUI()` in `server.ts`:

```ts
// app.config.server.ts
import { provideServerRendering, withRoutes } from "@angular/ssr";
import { provideAnywhereUIServerRendering } from "@anywhere-ui/angular/ssr";

const serverConfig: ApplicationConfig = {
  providers: [provideServerRendering(withRoutes(serverRoutes)), provideAnywhereUIServerRendering()],
};
```

```ts
// server.ts
import { renderAnywhereUI } from "@anywhere-ui/angular/ssr";

app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then(async (response) =>
      response ? writeResponseToNodeResponse(await renderAnywhereUI(response), res) : next(),
    )
    .catch(next);
});
```

The wrappers set inputs as properties, which the server DOM does not serialize:
`provideAnywhereUIServerRendering()` writes the string, number and boolean inputs as the
components' attributes before Angular serializes the page, and `renderAnywhereUI()` renders the
components in it with `@anywhere-ui/core/hydrate` (an HTML string works too).

- The object and array inputs that hold a component's data (`[options]`, `[items]`, `[nodes]`, a
  DataTable's `[value]` and `[columns]`) are written as JSON attributes, so the server render draws
  the data. Other objects (`[pt]`, `[anyStyle]`) and functions (`[rowClass]`) are applied when the
  component hydrates.
- Overlays and modals render closed on the server and open in the browser.
- VirtualScroller has no shadow DOM: it renders its rows around its item template in the light DOM,
  which Angular cannot hydrate (`NG0500`), so render it in the browser only with `@defer`. The
  server logs an `[anywhere-ui]` warning when it is not. Every other component, InputText with a
  `slot="start"` element included, server-renders and hydrates with its children.
- The Angular SSR smoke app in this repository (`packages/ssr/angular`) is built, served and
  checked in CI by `npm run test:ssr:apps`.

## Migrating to 1.0 (`ng update`)

0.13.0 renamed the events, CSS parts, props and methods that did not follow the conventions and kept
the old names working; 1.0.0 removes them. `ng update` runs the migration (as the 0.13.0 and the
1.0.0 migration, so an app on 0.13 gets it too), which rewrites them in your templates,
components and stylesheets (`(rowClick)` → `(aOnRowClick)`, `[anyAriaRequired]` → `[required]`,
`::part(any-button)` → `::part(root)`) and logs what needs a hand:

```sh
ng update @anywhere-ui/angular
# already updated: run the migration on its own
ng update @anywhere-ui/angular --migrate-only --from=0.12.0 --to=1.0.0
```

It is the [`@anywhere-ui/migrate`](https://github.com/adaleks/anywhere-ui/tree/main/packages/migrate#readme)
codemod (`npx @anywhere-ui/migrate` does the same outside `ng update`). See the
[Migrating to 1.0 guide](https://adaleks.github.io/anywhere-ui-showcase-production/migration).

## Migrating from 0.10

- The wrappers are standalone components now and the components come from `dist/components`; the
  core loader no longer runs at startup. `AnywhereUiModule.forRoot()` keeps working and now covers
  every component (it used to declare 18).
- New: `provideAnywhereUI()` for `bootstrapApplication`, `ANYWHERE_UI_COMPONENTS` and
  `ANYWHERE_UI_VALUE_ACCESSORS`, and the runtime helpers listed above.

## License

MIT © [Adaleks Technology](https://github.com/adaleks)
