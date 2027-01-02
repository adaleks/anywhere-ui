import AbstractView from "../AbstractView.js";
import { Cities } from "../../data/Cities.js";
import CacheService from "../../services/CacheService.js";

export default class extends AbstractView {
  constructor(params) {
    super(params);
    this.setTitle("Dropdown");
  }

  executeScript() {
    this.appDoc = document.querySelector("#app-doc");
    this.appDoc.apiDocs = ["any-dropdown", "any-overlay"];
    this.appDoc.docs = [
      {
        id: "basic",
        label: "Basic",
        component: "dropdown-basic",
      },
      {
        id: "template",
        label: "Template",
        component: "dropdown-template",
      },
      {
        id: "filter",
        label: "Filter",
        component: "dropdown-filter",
      },
      {
        id: "virtual-scroll",
        label: "Virtual Scroll",
        component: "dropdown-virtual-scroll",
      },
      {
        id: "float-label",
        label: "Float label",
        component: "form-field-demo",
      },
      {
        id: "field-icons",
        label: "Icons in the field",
        component: "form-field-demo",
      },
      {
        id: "disabled",
        label: "Disabled",
        component: "dropdown-disabled",
      },
      {
        id: "validation",
        label: "Validation",
        component: "form-validation-demo",
      },
      {
        id: "mobile",
        label: "Mobile",
        component: "dropdown-mobile",
      },
    ];
  }

  async getHtml() {
    return fetch("app/views/Dropdown/Dropdown.html").then((data) => {
      return data.text();
    });
  }
}
