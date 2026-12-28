import { Component, Host, Prop, State, h } from "@stencil/core";
import type { DataTableColumn, DataTableEditorContext } from "../../../../data-table/data-table";

type Lock = "editable" | "readonly" | "disabled";

const LOCK_OPTIONS = [
  { label: "Editable", value: "editable" },
  { label: "Read-only", value: "readonly" },
  { label: "Disabled", value: "disabled" },
];

const PRIORITY_OPTIONS = ["Low", "Medium", "High"].map((value) => ({ label: value, value }));

const TASKS = [
  { id: 1, task: "Write the release notes", priority: "High", owner: "Ada", done: false },
  { id: 2, task: "Review the pull request", priority: "Medium", owner: "Grace", done: true },
  { id: 3, task: "Update the screenshots", priority: "Low", owner: "Linus", done: false },
  { id: 4, task: "Plan the next milestone", priority: "Medium", owner: "Margaret", done: false },
];

@Component({
  tag: "data-table-edit-states",
  shadow: false,
  scoped: true,
})
export class DataTableEditStates {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() rows: any[] = TASKS;
  @State() lock: Lock = "editable";
  @State() status = "Click Priority to pick it with the custom editor";

  private columns: DataTableColumn[] = [
    { field: "task", header: "Task", editor: "text", required: true, minWidth: 200 },
    {
      field: "priority",
      header: "Priority",
      minWidth: 220,
      // A custom editor: any content, wired to the edit through the context.
      editor: (context: DataTableEditorContext) => (
        <any-select-button
          size="small"
          allowEmpty={false}
          ariaLabel="Priority"
          options={PRIORITY_OPTIONS}
          value={context.value}
          onValueChange={(event: CustomEvent) => {
            event.stopPropagation();
            context.setValue(event.detail.value);
            context.save();
          }}
        ></any-select-button>
      ),
    },
    { field: "owner", header: "Owner", minWidth: 110 },
    {
      field: "done",
      header: "Done",
      editor: "checkbox",
      align: "center",
      // Finished tasks are locked.
      editable: (row: any) => !row.done,
      body: (row: any) => (row.done ? "Yes" : "No"),
    },
  ];

  public code: any = {
    basic: `<any-data-table edit-mode="cell" readonly></any-data-table>`,
    html: `<div class="full-card">
  <div class="data-table-select-all-toolbar">
    <any-select-button id="edit-lock" aria-label="Editing" allow-empty="false" size="small"></any-select-button>
  </div>
  <any-data-table id="tasks" edit-mode="cell" data-key="id"></any-data-table>
  <p id="lock-state">Editable</p>
</div>`,
    javascript: `const table = document.querySelector("#tasks");
const priorities = ["Low", "Medium", "High"].map((value) => ({ label: value, value }));

table.columns = [
  { field: "task", header: "Task", editor: "text", required: true, minWidth: 200 },
  {
    field: "priority",
    header: "Priority",
    minWidth: 220,
    // A custom editor returns a DOM node and saves through the context.
    editor: (context) => {
      const picker = document.createElement("any-select-button");
      picker.size = "small";
      picker.allowEmpty = false;
      picker.ariaLabel = "Priority";
      picker.options = priorities;
      picker.value = context.value;
      picker.addEventListener("valueChange", (event) => {
        event.stopPropagation();
        context.setValue(event.detail.value);
        context.save();
      });
      return picker;
    },
  },
  { field: "owner", header: "Owner", minWidth: 110 },
  {
    field: "done",
    header: "Done",
    editor: "checkbox",
    align: "center",
    // Finished tasks are locked.
    editable: (row) => !row.done,
    body: (row) => (row.done ? "Yes" : "No"),
  },
];
table.value = [
  { id: 1, task: "Write the release notes", priority: "High", owner: "Ada", done: false },
  { id: 2, task: "Review the pull request", priority: "Medium", owner: "Grace", done: true },
  { id: 3, task: "Update the screenshots", priority: "Low", owner: "Linus", done: false },
  { id: 4, task: "Plan the next milestone", priority: "Medium", owner: "Margaret", done: false },
];

// readonly blocks editing; disabled also blocks selection, sorting and paging.
const lock = document.querySelector("#edit-lock");
const state = document.querySelector("#lock-state");
lock.options = [
  { label: "Editable", value: "editable" },
  { label: "Read-only", value: "readonly" },
  { label: "Disabled", value: "disabled" },
];
lock.value = "editable";
lock.addEventListener("valueChange", (event) => {
  table.readonly = event.detail.value === "readonly";
  table.disabled = event.detail.value === "disabled";
  state.textContent = event.detail.value;
});
table.addEventListener("aOnEditComplete", (event) => {
  state.textContent = "Saved " + event.detail.newRow.task;
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              A function <code>editor</code> renders any control from a{" "}
              <code>DataTableEditorContext</code> and calls <code>setValue()</code>,{" "}
              <code>save()</code> or <code>cancel()</code>; here Priority is picked with a select
              button and saved at once. A column's <code>editable</code> function locks single cells
              (finished tasks keep their Done value). <code>readonly</code> shows the data without
              opening any editor, and <code>disabled</code> also blocks selection, sorting, paging
              and the methods, from the pointer and the keyboard.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <div class="data-table-select-all-toolbar">
              <any-select-button
                ariaLabel="Editing"
                allowEmpty={false}
                size="small"
                options={LOCK_OPTIONS}
                value={this.lock}
                onValueChange={(event) => {
                  const value = event.detail.value;
                  if (value !== "editable" && value !== "readonly" && value !== "disabled") return;
                  this.lock = value;
                  this.status =
                    value === "editable"
                      ? "editors open again"
                      : value === "readonly"
                        ? "no editor opens"
                        : "the table takes no input";
                }}
              ></any-select-button>
            </div>
            <any-data-table
              columns={this.columns}
              value={this.rows}
              editMode="cell"
              dataKey="id"
              readonly={this.lock === "readonly"}
              disabled={this.lock === "disabled"}
              onAOnEditComplete={(event) => {
                this.rows = event.detail.value;
                this.status = `Saved ${event.detail.newRow.task}`;
              }}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              {LOCK_OPTIONS.find((option) => option.value === this.lock)?.label}: {this.status}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-edit-states"></app-code>
        </section>
      </Host>
    );
  }
}
