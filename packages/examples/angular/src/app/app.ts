import {
  AfterViewInit,
  ApplicationRef,
  Component,
  ComponentRef,
  Directive,
  ElementRef,
  EnvironmentInjector,
  createComponent,
  inject,
  reflectComponentType,
} from '@angular/core';
import * as Bindings from '@anywhere-ui/angular';
import { setDeviceMode } from '@anywhere-ui/angular';
import { createDomRenderer, setElementProp } from '../shared/dom-renderer.js';
import { createPlayground } from '../shared/playground.js';
import { APP_VERSION } from '../shared/version.js';

const pascal = (tag: string) =>
  tag.replace(/(^|-)([a-z])/g, (_, __, letter: string) => letter.toUpperCase());

/**
 * Angular chapter: every any-* node of the preview tree is an instance of the
 * @anywhere-ui/angular proxy component, created with createComponent(), its
 * props written with setInput() and its children projected through
 * <ng-content>. Events are DOM listeners on the host element, which is what a
 * `(valueChange)="…"` template binding subscribes to.
 */
@Directive()
export abstract class PlaygroundHost implements AfterViewInit {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(EnvironmentInjector);
  private readonly appRef = inject(ApplicationRef);
  /** How the app was bootstrapped, shown in the top bar. */
  protected abstract readonly variant: string;

  ngAfterViewInit(): void {
    const { injector, appRef } = this;
    createPlayground({
      root: this.host.nativeElement,
      framework: 'angular',
      version: APP_VERSION,
      variant: this.variant,
      adapter: {
        setDeviceMode,
        mount(previewHost, { report }) {
          const reported = new Set<string>();
          const reportOnce = (message: string, detail: string) => {
            if (reported.has(detail)) return;
            reported.add(detail);
            report(message, detail);
          };
          return createDomRenderer(previewHost, {
            create(node, children) {
              const type = node.tag.startsWith('any-')
                ? (Bindings as Record<string, any>)[pascal(node.tag)]
                : undefined;
              if (node.tag.startsWith('any-') && !type) {
                reportOnce('missing proxy', `${pascal(node.tag)} is not exported by @anywhere-ui/angular`);
              }
              if (!type) {
                const element = document.createElement(node.tag);
                element.append(...children);
                return {
                  element,
                  set: (key, value) => setElementProp(element, key, value),
                  listen: (name, handler) => element.addEventListener(name, handler),
                };
              }
              const ref: ComponentRef<any> = createComponent(type, {
                environmentInjector: injector,
                projectableNodes: [children],
              });
              appRef.attachView(ref.hostView);
              const element = ref.location.nativeElement as HTMLElement;
              const inputs = new Set(reflectComponentType(type)?.inputs.map((input) => input.propName));
              return {
                element,
                set: (key, value) => {
                  if (inputs.has(key)) {
                    ref.setInput(key, value);
                    return;
                  }
                  if (!['class', 'slot', 'id', 'tabindex', 'style'].includes(key)) {
                    reportOnce('missing input', `${pascal(node.tag)} has no input "${key}"`);
                  }
                  setElementProp(element, key, value);
                },
                listen: (name, handler) => element.addEventListener(name, handler),
                destroy: () => {
                  appRef.detachView(ref.hostView);
                  ref.destroy();
                  element.remove();
                },
              };
            },
          });
        },
      },
    });
  }
}

/** Standalone bootstrap: `bootstrapApplication(App, { providers: [provideAnywhereUI()] })`. */
@Component({
  selector: 'app-root',
  template: '',
})
export class App extends PlaygroundHost {
  protected readonly variant = 'standalone';
}
