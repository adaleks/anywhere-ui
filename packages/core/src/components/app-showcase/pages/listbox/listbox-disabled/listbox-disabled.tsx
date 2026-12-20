import { Component, Host, Prop, h } from "@stencil/core";
import { Cities } from "../../../../../app/data/Cities";
import CacheService from "../../../../../app/services/CacheService";

@Component({
  tag: "listbox-disabled",
  styleUrl: "listbox-disabled.scss",
  shadow: false,
  scoped: true,
})
export class ListboxDisabled {
  @Prop() textId: string;

  @Prop() textTitle: string;

  public cities: any = Cities;
  public cache: any = new CacheService();
  public citiesFormated: any[] = [];

  public listboxWidth = {
    filter: { width: "15rem" },
  };

  public code: any = {
    basic: `

<any-listbox id="listboxDisabled" disabled="true"></any-listbox>

`,

    html: `

<div class="full-card flex justify-content-center">
  <any-listbox id="listboxDisabled" disabled="true"></any-listbox>
</div>

`,

    javascript: `

let cities = [
  {
    label: "New York",
    value: {
      id: 1,
      name: "New York",
      code: "NY",
      countryCode: "us",
      country: "USA",
    },
  },
  {
    label: "Rome",
    value: {
      id: 2,
      name: "Rome",
      code: "RM",
      countryCode: "it",
      country: "Italy",
    },
  },
  {
    label: "London",
    value: {
      id: 3,
      name: "London",
      code: "LDN",
      countryCode: "gb",
      country: "England",
    },
  },
  {
    label: "Istanbul",
    value: {
      id: 4,
      name: "Istanbul",
      code: "IST",
      countryCode: "tr",
      country: "Turkey",
    },
  },
  {
    label: "Paris",
    value: {
      id: 5,
      name: "Paris",
      code: "PRS",
      countryCode: "fr",
      country: "France",
    },
  },
  {
    label: "Belgrade",
    value: {
      id: 6,
      name: "Belgrade",
      code: "BGD",
      countryCode: "rs",
      country: "Serbia",
    },
  },
  {
    label: "Tokyo",
    value: {
      id: 7,
      name: "Tokyo",
      code: "TOK",
      countryCode: "jp",
      country: "Japan",
    },
  },
  {
    label: "Madrid",
    value: {
      id: 8,
      name: "Madrid",
      code: "MAD",
      countryCode: "es",
      country: "Spain",
    },
  },
];

let listboxDisabled = document.getElementById("listboxDisabled");

listboxDisabled.options = cities;
listboxDisabled.anyStyle = {
  width: "15rem"
};

listboxDisabled.addEventListener("valueChange", (event) => {
  console.log(event.detail.value);
});

`,
  };

  componentWillLoad() {
    let cities = [];
    if (!this.cache.get("listboxCitiesItems")?.length) {
      cities = this.cities.map((obj) => {
        if (obj.value.countryCode) {
          obj.value.countryCode = obj.value.countryCode.toLowerCase();
        }
        return obj;
      });

      this.cache.set("listboxCitiesItems", cities);
    }

    this.citiesFormated = this.cache.get("listboxCitiesItems");
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              When disabled is present, the list is not a tab stop and no
              option can be selected by mouse, touch or keyboard. Single options
              are disabled with a disabled field on the option (or the field
              named by optionDisabled); the keyboard skips them.
            </p>
          </app-docsectiontext>
          <div class="full-card flex justify-content-center">
            <any-listbox
              options={this.citiesFormated}
              anyStyle={this.listboxWidth.filter}
              disabled={true}
              id="listboxDisabled"
            ></any-listbox>
          </div>
          <app-code code={this.code} selector="listbox-disabled"></app-code>
        </section>
      </Host>
    );
  }
}
