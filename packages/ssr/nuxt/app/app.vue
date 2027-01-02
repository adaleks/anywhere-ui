<script setup lang="ts">
// The regular `@anywhere-ui/vue` wrappers: the `@anywhere-ui/vue/nuxt` module renders
// the components in the HTML Nuxt sends as Declarative Shadow DOM, and they hydrate in
// the browser.
import {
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
} from "@anywhere-ui/vue";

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

const count = ref(0);
const name = ref("Ada");
</script>

<template>
  <main style="display: grid; gap: 1rem; max-width: 40rem; margin: 2rem auto">
    <h1>AnywhereUI on Nuxt</h1>
    <section data-ssr="static">
      <AnyButton label="Save" icon="fa-solid:check" />
      <AnyTag value="Server" />
      <AnyMessage severity="warning" text="Rendered on the server" :closable="true" />
      <AnyBadge value="3" />
      <AnyCheckbox label="Accept the terms" :checked="true" />
      <AnyInputText label="Name" value="Ada" helper-text="Rendered on the server" />
      <!-- a slotted child stays the page's: the field is in the shadow root -->
      <AnyInputText label="Handle" value="ada">
        <span slot="start" data-slotted="">@</span>
      </AnyInputText>
      <AnyInputNumber label="Guests" :value="2" />
      <AnyInputTextarea label="Note" value="A note" />
      <AnyPassword :toggle-mask="true" :feedback="true" placeholder="Password" />
      <AnyInputMask mask="(999) 999-9999" value="5551234567" />
      <AnyInputOtp :length="6" :integer-only="true" value="2468" />
      <AnyRating :value="3" />
      <AnyProgressBar :value="60" />
      <AnyProgressSpinner aria-label="Loading on the server" :stroke-width="5" />
      <AnyAvatarGroup :max="2" aria-label="Team">
        <AnyAvatar label="AL" shape="circle" />
        <AnyAvatar label="GH" shape="circle" />
        <AnyAvatar label="AT" shape="circle" />
      </AnyAvatarGroup>
      <AnyDivider align="center" type="dashed"><span>Or continue with</span></AnyDivider>
      <AnyCard header="Delivery" subtitle="Arrives Friday">
        <p>Your order left the warehouse.</p>
        <AnyButton slot="footer" label="Track parcel" />
      </AnyCard>
      <AnyPanel header="Monthly report" toggleable>
        <p>Orders grew by 12% compared with last month.</p>
      </AnyPanel>
      <AnyFieldset legend="Shipping address" toggleable>
        <AnyInputText label="City" />
      </AnyFieldset>
      <AnyToolbar aria-label="Files">
        <AnyButton slot="start" label="New" />
        <AnyButton slot="end" label="Share" />
      </AnyToolbar>
      <AnySplitter>
        <AnySplitterPanel :size="30" :min-size="20">Files</AnySplitterPanel>
        <AnySplitterPanel>Preview</AnySplitterPanel>
      </AnySplitter>
      <AnySkeleton width="10rem" height="1rem" />
      <AnyRadioGroup name="size" value="m">
        <AnyRadioButton value="s" label="Small" />
        <AnyRadioButton value="m" label="Medium" />
      </AnyRadioGroup>
      <AnyAccordion>
        <AnyAccordionPanel header="Details">Accordion body</AnyAccordionPanel>
      </AnyAccordion>
      <AnyTabView>
        <AnyTabPanel header="One">First tab</AnyTabPanel>
        <AnyTabPanel header="Two">Second tab</AnyTabPanel>
      </AnyTabView>
      <AnyDatePicker :inline="true" placeholder="Date" />
      <AnyDropdown :options="CITIES" value="RM" label="City" float-label="on">
        <span slot="fieldStart">*</span>
      </AnyDropdown>
      <AnyDataTable :columns="COLUMNS" :value="PEOPLE" />
      <AnyTreeTable :columns="FILE_COLUMNS" :value="FILES" :expanded-keys="['src']" />
    </section>
    <section data-ssr="interactive">
      <AnyButton id="increment" :label="`Clicked ${count}`" @a-on-click="count++" />
      <AnyInputText id="name" v-model="name" label="Name" />
      <!-- builds its rows around its children, so it renders in the browser only -->
      <ClientOnly>
        <AnyVirtualScroller id="rows" :items="ROWS" :item-size="32" style="height: 8rem">
          <div slot="item">#=item.label#</div>
        </AnyVirtualScroller>
      </ClientOnly>
      <p id="state">count={{ count }} name={{ name }}</p>
    </section>
  </main>
</template>
