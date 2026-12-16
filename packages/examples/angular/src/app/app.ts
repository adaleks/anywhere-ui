import { AfterViewInit, CUSTOM_ELEMENTS_SCHEMA, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import {
  CITY_OPTIONS,
  FRAMEWORK_OPTIONS,
  LANGUAGE_OPTIONS,
  SECTIONS,
  SHELL_MARKUP,
  defaultConfig,
  defaultValues,
  formatOptionValue,
  labelOf,
  labelsOf,
  parseOptionValue,
} from '../shared/sections.js';
import { setupShellDemo } from '../shared/shell-demo.js';
import { mountShellExample } from '../shared/shell-examples.js';
import { APP_VERSION } from '../shared/version.js';

type LogEntry = { time: string; name: string; detail: string };

@Component({
  selector: 'app-root',
  imports: [],
  styleUrl: './app.css',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './app.html',
})
export class App implements OnInit, AfterViewInit {
  sections = SECTIONS;
  activeId = SECTIONS[0].id;
  get visibleSections() {
    return SECTIONS.filter((section) => section.id === this.activeId);
  }
  get activeSection() {
    return (
      SECTIONS.find((section) => section.id === this.activeId) ?? SECTIONS[0]
    );
  }
  sectionIndex(section: any): number {
    return SECTIONS.indexOf(section);
  }
  selectSection(id: string): void {
    this.activeId = id;
    history.replaceState(null, '', `#${id}`);
    this.cdr.detectChanges();
    window.setTimeout(() => {
      this.applySection(id);
      this.cdr.detectChanges();
    });
  }
  config: any = defaultConfig();
  values: any = defaultValues();
  logs: Record<string, LogEntry[]> = {};
  handlers: Record<string, any> = {};
  theme = 'anywhere-default-dark-violet';
  appVersion = APP_VERSION;
  formatOptionValue = formatOptionValue;
  parseOptionValue = parseOptionValue;

  themes: Array<[string, string]> = [
    ['', 'Violet light'],
    ['anywhere-default-dark-violet', 'Violet dark (default)'],
    ['anywhere-default-light-purple', 'Purple light'],
    ['anywhere-default-dark-purple', 'Purple dark'],
    ['bootstrap4-light-blue', 'Bootstrap light blue'],
    ['bootstrap4-light-purple', 'Bootstrap light purple'],
    ['bootstrap4-dark-blue', 'Bootstrap dark blue'],
    ['bootstrap4-dark-purple', 'Bootstrap dark purple'],
  ];

  shellMarkup: any;
  shellIds = ["dialog", "drawer", "tooltip", "popover", "menu", "menubar", "breadcrumb", "contextmenu", "toast", "paginator", "data-table", "date-picker", "tree", "accordion", "confirm-dialog", "skeleton", "progress-bar"];
  constructor(private readonly cdr: ChangeDetectorRef, private readonly sanitizer: DomSanitizer) {
    this.shellMarkup = this.sanitizer.bypassSecurityTrustHtml(SHELL_MARKUP);
    for (const section of SECTIONS) {
      this.handlers[section.id] = {
        valueChange: (event: CustomEvent) => this.onValueChange(section, event),
        aOnClick: (event: CustomEvent) =>
          this.append(section.id, 'aOnClick', event.detail ?? {}),
        ...(section.id === 'autocomplete'
          ? { aOnQuery: (event: CustomEvent) => this.append(section.id, 'aOnQuery', event.detail ?? {}) }
          : {}),
        ...(section.id === 'chip'
          ? {
              aOnRemove: (event: CustomEvent) => {
                // Keep the chip in the playground; only log the event.
                event.preventDefault();
                this.append(section.id, 'aOnRemove', { label: event.detail?.label });
              },
            }
          : {}),
        ...(section.id === 'slider'
          ? { slideEnd: (event: CustomEvent) => this.append(section.id, 'slideEnd', event.detail ?? {}) }
          : {}),
      };
    }
  }

  private attached = new WeakSet<Element>();

  ngOnInit(): void {
    document.documentElement.setAttribute('data-framework', 'angular');
    const hash = window.location.hash.replace(/^#/, '');
    if (SECTIONS.some((section) => section.id === hash)) {
      this.activeId = hash;
    }
    window.addEventListener('hashchange', this.onHashChange);
  }

  private readonly onHashChange = () => {
    const hash = window.location.hash.replace(/^#/, '');
    if (SECTIONS.some((section) => section.id === hash)) {
      this.activeId = hash;
      this.cdr.detectChanges();
      window.setTimeout(() => {
        this.applySection(hash);
        this.cdr.detectChanges();
      });
    }
  };

  ngOnDestroy(): void {
    window.removeEventListener('hashchange', this.onHashChange);
  }

  ngAfterViewInit(): void {
    this.applyAll();
    // the custom elements can be upgraded slightly after the view init tick
    window.setTimeout(() => this.applyAll(), 120);
  }

  private applyAll(): void {
    for (const section of this.sections) {
      this.applySection(section.id);
    }
  }

  private applySection(sectionId: string): void {
    const section = this.sections.find((item) => item.id === sectionId);
    if (!section) return;
    const host: any = document.querySelector('#' + sectionId + ' ' + section.tag);
    if (this.shellIds.includes(sectionId)) {
      const shellHost = document.querySelector(`#${sectionId} .shell-example-host`) as HTMLElement | null;
      mountShellExample(shellHost, sectionId, this.config[sectionId]);
    }
    if (sectionId === "app-shell") {
      setupShellDemo(document.querySelector("#app-shell"), this.config["app-shell"].items);
    }
    if (!host) {
      return;
    }

    const props = this.props(sectionId);
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined) continue;
      try {
        host[key] = value;
      } catch {
        // ignore read-only DOM properties
      }
    }

    if (sectionId === 'radio-button') {
      const radios = Array.from(host.querySelectorAll('any-radio-button')) as any[];
      this.radioOptions().forEach((radio, index) => {
        const element = radios[index];
        if (!element) return;
        for (const [key, value] of Object.entries(radio)) {
          try {
            element[key] = value;
          } catch {
            // ignore
          }
        }
      });
    }

    if (sectionId === 'tab-view') {
      const panels = Array.from(host.querySelectorAll('any-tab-panel')) as any[];
      if (panels[1]) panels[1].disabled = !!this.config['tab-view'].disableSecond;
    }

    if (!this.attached.has(host)) {
      const handlers = this.handlers[sectionId];
      if (handlers?.valueChange) host.addEventListener('valueChange', handlers.valueChange);
      if (handlers?.aOnClick) host.addEventListener('aOnClick', handlers.aOnClick);
      this.attached.add(host);
    }
  }

  setTheme(value: string): void {
    this.theme = value;
    if (value) {
      document.documentElement.setAttribute('data-theme', value);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  events(sectionId: string) {
    return this.handlers[sectionId] ?? {};
  }

  private radioProps(value: string, label: string) {
    return {
      name: this.config['radio-button'].name,
      value,
      label,
      disabled: !!this.config['radio-button'].disabled,
    };
  }

  radioOptions() {
    return [
      this.radioProps('angular', 'Angular'),
      this.radioProps('vue', 'Vue'),
      this.radioProps('svelte', 'Svelte'),
    ];
  }

  virtualItems(count: number): any[] {
    return Array.from({ length: Number(count) }, (_, index) => ({
      label: `Item ${index + 1}`,
      value: index + 1,
    }));
  }

  props(sectionId: string): any {
    const section = SECTIONS.find((item) => item.id === sectionId);
    const props: any = { ...this.config[sectionId] };
    if (section?.model === 'value') props.value = this.values[sectionId];
    if (section?.model === 'checked') props.checked = this.values[sectionId];
    if (sectionId === 'virtual-scroller') {
      const customItems = this.config['virtual-scroller'].items;
      props.items =
        Array.isArray(customItems) && customItems.length
          ? customItems
          : this.virtualItems(this.config['virtual-scroller'].itemCount);
    }
    return props;
  }

  setOption(sectionId: string, key: string, value: any): void {
    this.config[sectionId] = { ...this.config[sectionId], [key]: value };
    this.applySection(sectionId);
  }

  onElementValue(sectionId: string, event: CustomEvent): void {
    const section = this.sections.find((item) => item.id === sectionId);
    if (section) this.onValueChange(section, event);
  }

  onElementClick(sectionId: string, event: CustomEvent): void {
    this.append(sectionId, 'aOnClick', event.detail ?? {});
  }

  append(sectionId: string, name: string, detail: any): void {
    const entry: LogEntry = {
      time: new Date().toLocaleTimeString(),
      name,
      detail: JSON.stringify(detail ?? null),
    };
    this.logs[sectionId] = [entry, ...(this.logs[sectionId] ?? [])].slice(0, 40);
    this.cdr.detectChanges();
  }

  private onValueChange(section: any, event: CustomEvent): void {
    const detail = event.detail;
    this.values[section.id] =
      section.model === 'checked'
        ? detail?.checked
        : detail?.value !== undefined
          ? detail.value
          : detail;
    this.append(section.id, 'valueChange', detail);
  }

  displayValue(section: any): string {
    if (section.model === 'checked') return String(this.values[section.id]);
    if (section.model === 'value') {
      const value = this.values[section.id];
      if (Array.isArray(value)) return labelsOf(value) || '—';
      return labelOf(value) ?? '—';
    }
    return '';
  }

  onTabClick(): void {
    window.setTimeout(() => {
      const view = document.querySelector('any-tab-view') as any;
      this.append('tab-view', 'activeIndex', view?.activeIndex ?? 0);
    }, 60);
  }
}
