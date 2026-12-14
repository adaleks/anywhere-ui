# @anywhere-ui/angular

Angular bindings for [AnywhereUI](https://github.com/adaleks/anywhere-ui). The package wraps every Web Component as an Angular component and adds typed inputs, outputs and `ngModel` support.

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

```ts
import { BrowserModule } from "@angular/platform-browser";
import { NgModule } from "@angular/core";
import { AnywhereUiModule } from "@anywhere-ui/angular";

import { AppComponent } from "./app.component";

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, AnywhereUiModule.forRoot()],
  bootstrap: [AppComponent],
})
export class AppModule {}
```

```html
<any-button label="Save" (aOnClick)="save()"></any-button>
<any-checkbox label="Accept terms" [(ngModel)]="accepted"></any-checkbox>
```

## Global config

`AnywhereUiModule.forRoot()` accepts the global AnywhereUI config:

```ts
import { AnywhereUiModule } from "@anywhere-ui/angular";

@NgModule({
  imports: [
    BrowserModule,
    AnywhereUiModule.forRoot({
      rippleEffect: false,
    }),
  ],
})
export class AppModule {}
```

| Config         | Type    | Default | Description                                             |
| -------------- | ------- | ------- | ------------------------------------------------------- |
| `rippleEffect` | boolean | `true`  | Adds the ripple effect to the components.               |
| `unstyled`     | boolean | `false` | Disables component styling so you can supply your own.  |
| `pt`           | object  | —       | Global Pass Through options keyed by component section. |

## Overlays

Dropdown and MultiSelect expose a controlled `isOpened` input and `open()` / `close()` methods.
DatePicker uses `visible` and emits `visibleChange`:

```html
<any-dropdown [isOpened]="frameworkOpen" placeholder="Select a framework"></any-dropdown>
<any-date-picker
  [visible]="dateOpen"
  (visibleChange)="dateOpen = $event.detail"
></any-date-picker>
```

`showAnimation` and `hideAnimation` accept the shared animation names (default
`fadeScaleIn` / `fadeScaleOut`).

## License

MIT © [Adaleks Technology](https://github.com/adaleks)
