import { Component, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AnywhereUiModule } from '@anywhere-ui/angular';

@Component({
  selector: 'app-root',
  imports: [AnywhereUiModule, FormsModule],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  @ViewChild('tabView') tabView?: any;

  frameworks = [
    { label: 'Angular', value: 'angular' },
    { label: 'React', value: 'react' },
    { label: 'Vue', value: 'vue' },
    { label: 'Vanilla', value: 'vanilla' },
  ];
  cities = [
    { label: 'New York', value: 'ny' },
    { label: 'Rome', value: 'rome' },
    { label: 'London', value: 'london' },
    { label: 'Istanbul', value: 'istanbul' },
    { label: 'Paris', value: 'paris' },
  ];
  languages = [
    { label: 'TypeScript', value: 'ts' },
    { label: 'JavaScript', value: 'js' },
    { label: 'CSS', value: 'css' },
    { label: 'HTML', value: 'html' },
    { label: 'Go', value: 'go' },
  ];
  virtualItems = Array.from({ length: 100 }, (_, index) => ({
    label: `Item ${index + 1}`,
    value: index + 1,
  }));

  themes: Array<[string, string]> = [
    ['', 'Violet (default)'],
    ['anywhere-default-dark-violet', 'Violet dark'],
    ['anywhere-default-light-purple', 'Purple light'],
    ['anywhere-default-dark-purple', 'Purple dark'],
    ['bootstrap4-light-blue', 'Bootstrap light blue'],
    ['bootstrap4-light-purple', 'Bootstrap light purple'],
    ['bootstrap4-dark-blue', 'Bootstrap dark blue'],
    ['bootstrap4-dark-purple', 'Bootstrap dark purple'],
  ];

  theme = '';
  clicks = 0;
  text = '';
  textarea = '';
  number: number | null = 5;
  switchChecked = true;
  checkboxChecked = true;
  radio = 'angular';
  dropdown: any = null;
  listbox: any = null;
  multiselect: any[] = [];
  tab = 'One';

  setTheme(value: string): void {
    this.theme = value;
    if (value) {
      document.documentElement.setAttribute('data-theme', value);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  onTabClick(): void {
    window.setTimeout(() => {
      const labels = ['One', 'Two', 'Three'];
      this.tab = labels[this.tabView?.activeIndex ?? 0] ?? 'One';
    }, 50);
  }

  labelOf(value: any): string {
    return value && typeof value === 'object' ? value.label ?? value.value : value;
  }

  labelsOf(values: any[]): string {
    return (values ?? []).map((value) => this.labelOf(value)).join(', ');
  }
}
