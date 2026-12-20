import { Component, ElementRef, afterNextRender, computed, signal, viewChild } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import {
  AnyCheckbox,
  AnyDropdown,
  AnyInputNumber,
  AnyInputText,
  BooleanValueAccessor,
  NumericValueAccessor,
  SelectValueAccessor,
  TextValueAccessor,
} from '@anywhere-ui/angular';

const OPTIONS = [
  { label: 'Belgrade', value: 'bg' },
  { label: 'Novi Sad', value: 'ns' },
  { label: 'Nis', value: 'ni' },
];

/**
 * The same controls bound three ways (open with `?forms`): template-driven
 * `ngModel`, a reactive `FormControl` and Signal Forms `[formField]`, all
 * through the @anywhere-ui/angular value accessors, in a zoneless app. The
 * examples test types into the controls and checks the models, then sets the
 * models from code and checks the elements.
 */
@Component({
  selector: 'app-root',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    FormField,
    AnyInputText,
    AnyDropdown,
    AnyCheckbox,
    AnyInputNumber,
    TextValueAccessor,
    SelectValueAccessor,
    BooleanValueAccessor,
    NumericValueAccessor,
  ],
  template: `
    <main class="forms-check">
      <h1>Angular forms</h1>
      <section id="ng-model">
        <any-input-text id="ng-text" [(ngModel)]="text"></any-input-text>
        <any-dropdown id="ng-dropdown" [options]="options" [(ngModel)]="city"></any-dropdown>
        <any-checkbox id="ng-check" [(ngModel)]="agree"></any-checkbox>
        <any-input-number id="ng-number" [(ngModel)]="amount"></any-input-number>
      </section>
      <section id="reactive">
        <any-input-text id="rx-text" [formControl]="rxText"></any-input-text>
        <any-dropdown id="rx-dropdown" [options]="options" [formControl]="rxCity"></any-dropdown>
      </section>
      <section id="signal-forms">
        <any-input-text id="sf-text" [formField]="profile.name"></any-input-text>
        <any-dropdown id="sf-dropdown" [options]="options" [formField]="profile.city"></any-dropdown>
        <any-checkbox id="sf-check" [formField]="profile.agree"></any-checkbox>
      </section>
      <section id="outputs">
        <any-input-text id="ev-text" #evText (valueChange)="countTemplate()"></any-input-text>
      </section>
      <button id="set-from-code" type="button" (click)="setFromCode()">Set from code</button>
      <button id="toggle-disabled" type="button" (click)="toggleDisabled()">Toggle disabled</button>
      <pre id="state">{{ state() }}</pre>
    </main>
  `,
})
export class FormsCheck {
  readonly options = OPTIONS;

  // template-driven: plain fields with [(ngModel)], rendered through signals
  private readonly ngState = signal({ text: '', city: null as string | null, agree: false, amount: 0 as number | null });
  get text() { return this.ngState().text; }
  set text(value: string) { this.ngState.update((s) => ({ ...s, text: value })); }
  get city() { return this.ngState().city; }
  set city(value: string | null) { this.ngState.update((s) => ({ ...s, city: value })); }
  get agree() { return this.ngState().agree; }
  set agree(value: boolean) { this.ngState.update((s) => ({ ...s, agree: value })); }
  get amount() { return this.ngState().amount; }
  set amount(value: number | null) { this.ngState.update((s) => ({ ...s, amount: value })); }

  // reactive forms
  readonly rxText = new FormControl('', { nonNullable: true });
  readonly rxCity = new FormControl<string | null>(null);
  private readonly rxValues = signal({ text: '', city: null as string | null, disabled: false });

  // Signal Forms
  private readonly profileModel = signal({ name: '', city: '', agree: false });
  readonly profile = form(this.profileModel);

  // Events: a (valueChange) template binding must fire once per DOM event.
  // The wrappers' @Output emitters never emit on purpose: Angular listens to
  // the DOM event and to the output for a template binding, so an emitting
  // output would call every template handler twice. Code that needs the
  // events listens to the element (fromEvent(host, 'valueChange')).
  private readonly evHost = viewChild.required('evText', { read: ElementRef });
  private readonly events = signal({ template: 0, dom: 0 });
  countTemplate(): void {
    this.events.update((e) => ({ ...e, template: e.template + 1 }));
  }

  readonly state = computed(() =>
    JSON.stringify({
      ngModel: this.ngState(),
      reactive: this.rxValues(),
      signalForms: this.profileModel(),
      events: this.events(),
    })
  );

  constructor() {
    afterNextRender(() => {
      (this.evHost().nativeElement as HTMLElement).addEventListener('valueChange', () =>
        this.events.update((e) => ({ ...e, dom: e.dom + 1 }))
      );
    });
    this.rxText.valueChanges.subscribe((text) => this.rxValues.update((s) => ({ ...s, text })));
    this.rxCity.valueChanges.subscribe((city) => this.rxValues.update((s) => ({ ...s, city })));
  }

  setFromCode(): void {
    this.ngState.set({ text: 'From code', city: 'ni', agree: true, amount: 7 });
    this.rxText.setValue('Reactive code');
    this.rxCity.setValue('ns');
    this.profileModel.set({ name: 'Signal code', city: 'bg', agree: true });
  }

  toggleDisabled(): void {
    const disabled = !this.rxValues().disabled;
    if (disabled) this.rxText.disable();
    else this.rxText.enable();
    this.rxValues.update((s) => ({ ...s, disabled }));
  }
}
