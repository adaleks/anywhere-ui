import { useEffect, useRef, useState } from "react";
import {
  AnyBadge,
  AnyButton,
  AnyCheckbox,
  AnyDropdown,
  AnyInputNumber,
  AnyInputSwitch,
  AnyInputText,
  AnyInputTextarea,
  AnyListbox,
  AnyMultiselect,
  AnyRadioButton,
  AnyRadioGroup,
  AnyRippleEffect,
  AnyTabPanel,
  AnyTabView,
} from "@anywhere-ui/react";

const options = (values: string[]) => values.map((value) => ({ label: value, value }));
const FRAMEWORKS = options(["Angular", "React", "Vue", "Vanilla"]);
const CITIES = options(["New York", "Rome", "London", "Istanbul", "Paris"]);
const LANGUAGES = options(["TypeScript", "JavaScript", "CSS", "HTML", "Go"]);
const VIRTUAL_ITEMS = Array.from({ length: 100 }, (_, index) => ({
  label: `Item ${index + 1}`,
  value: index + 1,
}));

const labelOf = (value: any) =>
  value && typeof value === "object" ? value.label ?? value.value : value;

export default function App() {
  const [theme, setTheme] = useState("");
  const [clicks, setClicks] = useState(0);
  const [text, setText] = useState("");
  const [textarea, setTextarea] = useState("");
  const [number, setNumber] = useState(5);
  const [switchChecked, setSwitchChecked] = useState(true);
  const [checkboxChecked, setCheckboxChecked] = useState(true);
  const [radio, setRadio] = useState("angular");
  const [dropdown, setDropdown] = useState<any>(null);
  const [listbox, setListbox] = useState<any>(null);
  const [multiselect, setMultiselect] = useState<any[]>([]);
  const [tab, setTab] = useState("One");
  const tabRef = useRef<any>(null);
  const scrollerHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    if (!theme) document.documentElement.removeAttribute("data-theme");
  }, [theme]);

  useEffect(() => {
    const host = scrollerHostRef.current;
    if (!host) return;
    let cancelled = false;

    // Create the element imperatively: the Stencil component needs the item
    // template in its light DOM before the items are assigned.
    const scroller = document.createElement("any-virtual-scroller");
    scroller.setAttribute("scroller-height", "180px");
    scroller.setAttribute("item-size", "32");
    scroller.innerHTML = '<div slot="item">#=item.label#</div>';
    host.replaceChildren(scroller);

    customElements.whenDefined("any-virtual-scroller").then(() => {
      if (cancelled) return;
      (scroller as any).items = VIRTUAL_ITEMS;
    });

    return () => {
      cancelled = true;
      host.replaceChildren();
    };
  }, []);

  const onTabClick = () => {
    window.setTimeout(() => {
      const labels = ["One", "Two", "Three"];
      const view =
        tabRef.current?.querySelector?.("any-tab-view") ?? tabRef.current;
      setTab(labels[view?.activeIndex ?? 0] ?? "One");
    }, 50);
  };

  return (
    <div className="shell">
      <header>
        <div className="brand">
          <span>ANY</span>WHEREUI · React
        </div>
        <label className="theme-select">
          Theme
          <select value={theme} onChange={(event) => setTheme(event.target.value)}>
            <option value="">Violet (default)</option>
            <option value="anywhere-default-dark-violet">Violet dark</option>
            <option value="anywhere-default-light-purple">Purple light</option>
            <option value="anywhere-default-dark-purple">Purple dark</option>
            <option value="bootstrap4-light-blue">Bootstrap light blue</option>
            <option value="bootstrap4-light-purple">Bootstrap light purple</option>
            <option value="bootstrap4-dark-blue">Bootstrap dark blue</option>
            <option value="bootstrap4-dark-purple">Bootstrap dark purple</option>
          </select>
        </label>
      </header>

      <h1>All components with the React bindings</h1>
      <p className="lead">
        Every component comes from <code>@anywhere-ui/react</code>; the outputs show the values
        received through the wrapper event props.
      </p>

      <div className="grid">
        <section className="card">
          <h2>Button</h2>
          <div className="row">
            <AnyButton
              label="Primary"
              icon="fa-solid:arrow-right"
              iconPos="right"
              onAOnClick={() => setClicks((value) => value + 1)}
            />
            <AnyButton label="Outlined" styleClass="any-button-outlined" />
            <AnyButton label="Disabled" disabled />
          </div>
          <output className="output">clicks: {clicks}</output>
        </section>

        <section className="card">
          <h2>InputText</h2>
          <div className="stack">
            <AnyInputText
              label="Name"
              floatLabel
              value={text}
              onValueChange={(event: CustomEvent) => setText(event.detail ?? "")}
            />
            <AnyInputText placeholder="Disabled" disabled />
            <AnyInputText placeholder="Readonly" readonly />
          </div>
          <output className="output">value: {text || "—"}</output>
        </section>

        <section className="card">
          <h2>InputTextarea</h2>
          <div className="stack">
            <AnyInputTextarea
              rows={3}
              autoResize
              placeholder="Message"
              value={textarea}
              onValueChange={(event: CustomEvent) => setTextarea(event.detail?.value ?? event.detail ?? "")}
            />
            <AnyInputTextarea rows={2} disabled placeholder="Disabled" />
          </div>
          <output className="output">value: {textarea || "—"}</output>
        </section>

        <section className="card">
          <h2>InputNumber</h2>
          <AnyInputNumber
            value={number}
            showButtons
            min={0}
            max={100}
            step={5}
            onValueChange={(event: CustomEvent) => setNumber(event.detail?.value ?? 0)}
          />
          <output className="output">value: {number}</output>
        </section>

        <section className="card">
          <h2>InputSwitch</h2>
          <div className="stack">
            <AnyInputSwitch
              checked={switchChecked}
              onValueChange={(event: CustomEvent) => setSwitchChecked(!!event.detail?.checked)}
            />
            <AnyInputSwitch disabled />
          </div>
          <output className="output">checked: {String(switchChecked)}</output>
        </section>

        <section className="card">
          <h2>Checkbox</h2>
          <div className="stack">
            <AnyCheckbox
              binary
              label="Accept terms"
              checked={checkboxChecked}
              onValueChange={(event: CustomEvent) => setCheckboxChecked(!!event.detail?.checked)}
            />
            <AnyCheckbox binary label="Disabled" disabled />
          </div>
          <output className="output">checked: {String(checkboxChecked)}</output>
        </section>

        <section className="card">
          <h2>RadioButton</h2>
          <AnyRadioGroup
            name="framework"
            value={radio}
            onValueChange={(event: CustomEvent) => setRadio(event.detail?.value ?? "")}
          >
            <AnyRadioButton name="framework" value="angular" label="Angular" />
            <AnyRadioButton name="framework" value="vue" label="Vue" />
          </AnyRadioGroup>
          <output className="output">value: {radio || "—"}</output>
        </section>

        <section className="card">
          <h2>Dropdown</h2>
          <AnyDropdown
            placeholder="Select a framework"
            filter
            showClear
            options={FRAMEWORKS}
            onValueChange={(event: CustomEvent) => setDropdown(event.detail?.value ?? null)}
          />
          <output className="output">value: {labelOf(dropdown) ?? "—"}</output>
        </section>

        <section className="card">
          <h2>Listbox</h2>
          <AnyListbox
            filter
            options={CITIES}
            onValueChange={(event: CustomEvent) => setListbox(event.detail?.value ?? null)}
          />
          <output className="output">value: {labelOf(listbox) ?? "—"}</output>
        </section>

        <section className="card">
          <h2>MultiSelect</h2>
          <AnyMultiselect
            placeholder="Select languages"
            filter
            showClear
            showToggleAll
            options={LANGUAGES}
            onValueChange={(event: CustomEvent) => setMultiselect(event.detail?.value ?? [])}
          />
          <output className="output">
            value: {multiselect.map(labelOf).join(", ") || "—"}
          </output>
        </section>

        <section className="card">
          <h2>TabView</h2>
          <div ref={tabRef} onClick={onTabClick}>
            <AnyTabView>
              <AnyTabPanel header="One">
                <p className="muted">First panel</p>
              </AnyTabPanel>
              <AnyTabPanel header="Two">
                <p className="muted">Second panel</p>
              </AnyTabPanel>
              <AnyTabPanel header="Three">
                <p className="muted">Third panel</p>
              </AnyTabPanel>
            </AnyTabView>
          </div>
          <output className="output">active: {tab}</output>
        </section>

        <section className="card">
          <h2>VirtualScroller</h2>
          <div ref={scrollerHostRef} />
          <output className="output">items: {VIRTUAL_ITEMS.length}</output>
        </section>

        <section className="card">
          <h2>Badge</h2>
          <div className="row">
            <AnyBadge value="New" severity="success" />
            <AnyBadge value="Stable" />
            <AnyBadge value="Beta" severity="warning" size="lg" />
          </div>
        </section>

        <section className="card">
          <h2>RippleEffect</h2>
          <div className="ripple-box">
            Click me
            <AnyRippleEffect />
          </div>
        </section>
      </div>

      <footer>
        Rendered with @anywhere-ui/react · all 14 components, with the live values from their
        event props.
      </footer>
    </div>
  );
}
