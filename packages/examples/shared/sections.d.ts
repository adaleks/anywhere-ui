export interface SectionOption {
  key: string;
  type: "toggle" | "select" | "number" | "text" | "json";
  value: any;
  choices?: string[];
  min?: number;
  max?: number;
  step?: number;
  curated?: boolean;
  inherit?: boolean;
  /** The choice that stands for "not set", and the value the prop gets for it. */
  unset?: string;
  unsetValue?: any;
}

export interface Section {
  id: string;
  title: string;
  tag: string;
  description: string;
  model: "value" | "checked" | "none";
  initial?: any;
  events: string[];
  options: SectionOption[];
}

export const SECTIONS: Section[];
export const FRAMEWORK_OPTIONS: Array<{ label: string; value: string }>;
export const CITY_OPTIONS: Array<{ label: string; value: string }>;
export const LANGUAGE_OPTIONS: Array<{ label: string; value: string }>;
export function labelOf(value: any): any;
export function labelsOf(values: any[]): string;
export function optionsFor(section: Section): SectionOption[];
export function eventsFor(section: Section): string[];
export function parseOptionValue(option: SectionOption, raw: string): any;
export function formatOptionValue(option: SectionOption, value: any): string;
export function defaultConfig(): Record<string, any>;
export function defaultValues(): Record<string, any>;

