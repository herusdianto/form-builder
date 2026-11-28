export type FieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'tel'
  | 'url'
  | 'date'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'checkboxGroup'
  | 'file';

export interface FieldOption {
  label: string;
  value: string;
}

export interface Field {
  id: string;
  type: FieldType;
  name: string;
  label: string;
  placeholder?: string;
  helpText?: string;
  required: boolean;
  /**
   * Default value. Checkbox: "true" | "false". Checkbox group: comma-separated option values.
   */
  defaultValue?: string;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
  options?: FieldOption[];
  rows?: number;
  width: 'full' | 'half';
}

export interface FormSchema {
  title: string;
  submitLabel: string;
  fields: Field[];
}

export type Framework = 'html' | 'react' | 'vue' | 'angular' | 'svelte' | 'json';
export type StyleKit = 'plain' | 'bootstrap' | 'tailwind' | 'bulma' | 'foundation' | 'uikit' | 'daisyui';
export type Lang = 'en' | 'id';

export interface GeneratedFile {
  filename: string;
  language: string;
  content: string;
}
