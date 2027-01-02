import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import {
  AnyAccordion,
  AnyAccordionPanel,
  AnyBadge,
  AnyButton,
  AnyCheckbox,
  AnyDataTable,
  AnyDatePicker,
  AnyDropdown,
  AnyInputNumber,
  AnyInputText,
  AnyInputTextarea,
  AnyTreeTable,
  AnyPassword,
  AnyInputMask,
  AnyInputOtp,
  AnyRating,
  AnyProgressBar,
  AnyProgressSpinner,
  AnyAvatar,
  AnyAvatarGroup,
  AnyDivider,
  AnyCard,
  AnyPanel,
  AnyFieldset,
  AnyToolbar,
  AnySplitter,
  AnySplitterPanel,
  AnyRadioButton,
  AnyRadioGroup,
  AnySkeleton,
  AnyTabPanel,
  AnyTabView,
  AnyTag,
  AnyMessage,
  AnyVirtualScroller,
  TextValueAccessor,
} from "@anywhere-ui/angular";

const ROWS = Array.from({ length: 200 }, (_, index) => ({ label: `Row ${index + 1}` }));
// object and array props reach the server render as JSON attributes (#339)
const CITIES = [
  { label: "New York", value: "NY" },
  { label: "Rome", value: "RM" },
];
const COLUMNS = [
  { field: "name", header: "Name" },
  { field: "city", header: "City" },
];
const PEOPLE = [
  { name: "Ada", city: "London" },
  { name: "Grace", city: "Arlington" },
];
const FILE_COLUMNS = [{ field: "name", header: "File" }];
const FILES = [{ key: "src", data: { name: "src" }, children: [{ key: "app", data: { name: "app.ts" } }] }];

// The regular `@anywhere-ui/angular` wrappers: on the server the components render as
// Declarative Shadow DOM (`app.config.server.ts`, `server.ts`), and they hydrate in the
// browser.
@Component({
  selector: "app-root",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    TextValueAccessor,
    AnyAccordion,
    AnyAccordionPanel,
    AnyBadge,
    AnyButton,
    AnyCheckbox,
    AnyDataTable,
    AnyTreeTable,
    AnyDatePicker,
    AnyDropdown,
    AnyInputNumber,
    AnyInputText,
    AnyInputTextarea,
    AnyPassword,
    AnyInputMask,
    AnyInputOtp,
    AnyRating,
    AnyProgressBar,
    AnyProgressSpinner,
    AnyAvatar,
    AnyAvatarGroup,
    AnyDivider,
    AnyCard,
    AnyPanel,
    AnyFieldset,
    AnyToolbar,
    AnySplitter,
    AnySplitterPanel,
    AnyRadioButton,
    AnyRadioGroup,
    AnySkeleton,
    AnyTabPanel,
    AnyTabView,
    AnyTag,
    AnyMessage,
    AnyVirtualScroller,
  ],
  template: `
    <main style="display: grid; gap: 1rem; max-width: 40rem; margin: 2rem auto">
      <h1>AnywhereUI on Angular</h1>
      <section data-ssr="static">
        <any-button label="Save" icon="fa-solid:check"></any-button>
        <any-tag value="Server"></any-tag>
        <any-message severity="warning" text="Rendered on the server" [closable]="true"></any-message>
        <any-badge value="3"></any-badge>
        <any-checkbox label="Accept the terms" [checked]="true"></any-checkbox>
        <any-input-text label="Name" value="Ada" [helperText]="helper"></any-input-text>
        <!-- a slotted child stays the page's: the field is in the shadow root -->
        <any-input-text label="Handle" value="ada">
          <span slot="start" data-slotted="">&#64;</span>
        </any-input-text>
        <any-input-number label="Guests" [value]="2"></any-input-number>
        <any-input-textarea label="Note" value="A note"></any-input-textarea>
        <any-password [toggleMask]="true" [feedback]="true" placeholder="Password"></any-password>
        <any-input-mask mask="(999) 999-9999" value="5551234567"></any-input-mask>
        <any-input-otp [length]="6" [integerOnly]="true" value="2468"></any-input-otp>
        <any-rating [value]="3"></any-rating>
        <any-progress-bar [value]="60"></any-progress-bar>
        <any-progress-spinner ariaLabel="Loading on the server" [strokeWidth]="5"></any-progress-spinner>
        <any-avatar-group [max]="2" ariaLabel="Team">
          <any-avatar label="AL" shape="circle"></any-avatar>
          <any-avatar label="GH" shape="circle"></any-avatar>
          <any-avatar label="AT" shape="circle"></any-avatar>
        </any-avatar-group>
        <any-divider align="center" type="dashed"><span>Or continue with</span></any-divider>
        <any-card header="Delivery" subtitle="Arrives Friday">
          <p>Your order left the warehouse.</p>
          <any-button slot="footer" label="Track parcel"></any-button>
        </any-card>
        <any-panel header="Monthly report" toggleable>
          <p>Orders grew by 12% compared with last month.</p>
        </any-panel>
        <any-fieldset legend="Shipping address" toggleable>
          <any-input-text label="City"></any-input-text>
        </any-fieldset>
        <any-toolbar ariaLabel="Files">
          <any-button slot="start" label="New"></any-button>
          <any-button slot="end" label="Share"></any-button>
        </any-toolbar>
        <any-splitter>
          <any-splitter-panel [size]="30" [minSize]="20">Files</any-splitter-panel>
          <any-splitter-panel>Preview</any-splitter-panel>
        </any-splitter>
        <any-skeleton width="10rem" height="1rem"></any-skeleton>
        <any-radio-group name="size" value="m">
          <any-radio-button value="s" label="Small"></any-radio-button>
          <any-radio-button value="m" label="Medium"></any-radio-button>
        </any-radio-group>
        <any-accordion>
          <any-accordion-panel header="Details">Accordion body</any-accordion-panel>
        </any-accordion>
        <any-tab-view>
          <any-tab-panel header="One">First tab</any-tab-panel>
          <any-tab-panel header="Two">Second tab</any-tab-panel>
        </any-tab-view>
        <any-date-picker [inline]="true" placeholder="Date"></any-date-picker>
        <any-dropdown [options]="cities" value="RM" label="City" floatLabel="on"><span slot="fieldStart">*</span></any-dropdown>
        <any-data-table [columns]="columns" [value]="people"></any-data-table>
        <any-tree-table [columns]="fileColumns" [value]="files" [expandedKeys]="['src']"></any-tree-table>
      </section>
      <section data-ssr="interactive">
        <any-button id="increment" [label]="'Clicked ' + count()" (aOnClick)="count.set(count() + 1)"></any-button>
        <any-input-text id="name" label="Name" [(ngModel)]="name"></any-input-text>
        <!-- builds its rows around its children, so it renders in the browser only -->
        @defer (on idle) {
          <any-virtual-scroller id="rows" [items]="rows" [itemSize]="32" style="height: 8rem; display: block">
            <div slot="item">#=item.label#</div>
          </any-virtual-scroller>
        }
        <p id="state">count={{ count() }} name={{ name }}</p>
      </section>
    </main>
  `,
})
export class App {
  readonly helper = "Rendered on the server";
  readonly rows = ROWS;
  readonly cities = CITIES;
  readonly columns = COLUMNS;
  readonly people = PEOPLE;
  readonly fileColumns = FILE_COLUMNS;
  readonly files = FILES;
  readonly count = signal(0);
  name = "Ada";
}
