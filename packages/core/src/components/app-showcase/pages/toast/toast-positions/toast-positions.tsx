import { Component, Host, State, h } from "@stencil/core";
import { toast } from "../../../../../utils/toast";

@Component({
  tag: "toast-positions",
  styleUrl: "toast-positions.scss",
  shadow: false,
  scoped: true,
})
export class ToastPositions {
  @State() position:
    | "top-left"
    | "top-center"
    | "top-right"
    | "bottom-left"
    | "bottom-center"
    | "bottom-right" = "bottom-right";

  public code: any = {
    basic: `<any-toast></any-toast>`,
    html: `<any-toast position="bottom-left"></any-toast>

toast.show({ severity: "info", summary: "Position", detail: "bottom-left" });`,
    javascript: `const toast = document.querySelector("any-toast");\ntoast.show({ severity: "success", summary: "Saved" });`,
  };

  private show(position: typeof this.position) {
    this.position = position;
    toast.clear();
    toast.show({
      severity: "info",
      summary: `Position: ${position}`,
      detail: "Change the position and show another message.",
      life: 3000,
    });
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="positions" textTitle="Positions">
            <p>
              A single toast renderer can be placed in any corner or at the top
              and bottom center. Messages stack in the chosen direction.
            </p>
          </app-docsectiontext>
          <div class="full-card toast-positions">
            <div class="position-buttons">
              <any-button label="Top left" onClick={() => this.show("top-left")}></any-button>
              <any-button label="Top center" onClick={() => this.show("top-center")}></any-button>
              <any-button label="Top right" onClick={() => this.show("top-right")}></any-button>
              <any-button label="Bottom left" onClick={() => this.show("bottom-left")}></any-button>
              <any-button label="Bottom center" onClick={() => this.show("bottom-center")}></any-button>
              <any-button label="Bottom right" onClick={() => this.show("bottom-right")}></any-button>
            </div>
          </div>
          <any-toast position={this.position}></any-toast>
          <app-code code={this.code} selector="toast-positions"></app-code>
        </section>
      </Host>
    );
  }
}
