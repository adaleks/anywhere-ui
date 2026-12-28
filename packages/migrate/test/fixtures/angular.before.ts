// Angular: an inline template and a method through ElementRef.
import { Component, ElementRef, ViewChild } from "@angular/core";
import { AnyInputText } from "@anywhere-ui/angular";

@Component({
  selector: "app-profile",
  imports: [AnyInputText],
  template: `<any-input-text #name [anyAriaRequired]="true" (valueChange)="save($event)"></any-input-text>`,
})
export class ProfileComponent {
  @ViewChild("name", { read: ElementRef }) name!: ElementRef<HTMLAnyInputTextElement>;

  async focusName() {
    (await this.name.nativeElement.getInputRef())?.focus();
  }
}
