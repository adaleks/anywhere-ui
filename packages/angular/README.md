# AnywhereUI - Angular

Angular bindings for [AnywhereUI](https://github.com/adaleks/anywhere-ui). The package wraps the Web
Components as Angular components with typed inputs, outputs and `ngModel` support.

The npm package documentation lives in
[`projects/anywhere-ui/README.md`](./projects/anywhere-ui/README.md). It covers installation, styles,
`AnywhereUiModule`, global configuration and controlled overlays for Angular 22+.

## Build

From the repository root:

```bash
npm run build.framework-bindings
```

or from this workspace:

```bash
npm -w @anywhere-ui/angular run build
```

The build artifacts are written to `projects/anywhere-ui/dist/` and the Angular library is copied to
`dist/anywhere-ui/`.

## Documentation

- [Component showcase and API docs](https://adaleks.github.io/anywhere-ui-showcase-production/)
- [Interactive Angular examples](https://adaleks.github.io/anywhere-ui-examples-production/angular/)

## License

MIT © [Adaleks Technology](https://github.com/adaleks)
