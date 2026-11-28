import type { Field, FieldType, FormSchema } from './types';

export interface FieldTypeDef {
  type: FieldType;
  label: string;
  icon: string;
}

export const FIELD_TYPES: FieldTypeDef[] = [
  { type: 'text', label: 'Text', icon: 'Aa' },
  { type: 'email', label: 'Email', icon: '@' },
  { type: 'password', label: 'Password', icon: '••' },
  { type: 'number', label: 'Number', icon: '#' },
  { type: 'tel', label: 'Phone', icon: '☎' },
  { type: 'url', label: 'URL', icon: '⌁' },
  { type: 'date', label: 'Date', icon: '▦' },
  { type: 'textarea', label: 'Textarea', icon: '¶' },
  { type: 'select', label: 'Select', icon: '▾' },
  { type: 'radio', label: 'Radio Group', icon: '◉' },
  { type: 'checkbox', label: 'Checkbox', icon: '☑' },
  { type: 'checkboxGroup', label: 'Checkbox Group', icon: '☷' },
  { type: 'file', label: 'File Upload', icon: '⇪' },
];

export const typeLabel = (type: FieldType) => FIELD_TYPES.find((t) => t.type === type)?.label ?? type;

export const hasOptions = (type: FieldType) => type === 'select' || type === 'radio' || type === 'checkboxGroup';
export const isTextLike = (type: FieldType) =>
  ['text', 'email', 'password', 'number', 'tel', 'url', 'date'].includes(type);
export const supportsLength = (type: FieldType) =>
  ['text', 'email', 'password', 'tel', 'url', 'textarea'].includes(type);
export const supportsPattern = (type: FieldType) => ['text', 'password', 'tel'].includes(type);
export const supportsPlaceholder = (type: FieldType) => isTextLike(type) || type === 'textarea' || type === 'select';

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Converts free text into a safe camelCase identifier. */
export function toIdentifier(input: string): string {
  const words = input
    .normalize('NFKD')
    .replace(/[^\w\s]/g, ' ')
    .split(/[\s_]+/)
    .filter(Boolean);
  if (!words.length) return 'field';
  let id = words
    .map((w, i) => (i === 0 ? w.charAt(0).toLowerCase() + w.slice(1) : w.charAt(0).toUpperCase() + w.slice(1)))
    .join('');
  if (/^\d/.test(id)) id = 'f' + id;
  return id;
}

export function uniqueName(base: string, taken: string[]): string {
  if (!taken.includes(base)) return base;
  let i = 2;
  while (taken.includes(`${base}${i}`)) i++;
  return `${base}${i}`;
}

export interface FieldLabels {
  label?: string;
  option?: (n: number) => string;
}

export function createField(type: FieldType, takenNames: string[], labels: FieldLabels = {}): Field {
  const def = FIELD_TYPES.find((t) => t.type === type)!;
  const label = labels.label ?? def.label;
  const optionLabel = labels.option ?? ((n: number) => `Option ${n}`);
  const field: Field = {
    id: uid(),
    type,
    label,
    name: uniqueName(toIdentifier(label), takenNames),
    required: false,
    width: 'full',
  };
  if (hasOptions(type)) {
    field.options = [1, 2, 3].map((n) => ({ label: optionLabel(n), value: `option${n}` }));
  }
  if (type === 'textarea') field.rows = 4;
  return field;
}

export function emptySchema(): FormSchema {
  return { title: 'Untitled Form', submitLabel: 'Submit', fields: [] };
}

export const TEMPLATES: Record<string, () => FormSchema> = {
  'Contact Form': () => ({
    title: 'Contact Us',
    submitLabel: 'Send Message',
    fields: [
      { id: uid(), type: 'text', name: 'firstName', label: 'First Name', placeholder: 'John', required: true, width: 'half', minLength: 2 },
      { id: uid(), type: 'text', name: 'lastName', label: 'Last Name', placeholder: 'Doe', required: true, width: 'half' },
      { id: uid(), type: 'email', name: 'email', label: 'Email', placeholder: 'you@example.com', required: true, width: 'full' },
      {
        id: uid(),
        type: 'select',
        name: 'topic',
        label: 'Topic',
        placeholder: 'Choose a topic',
        required: true,
        width: 'full',
        options: [
          { label: 'General Question', value: 'general' },
          { label: 'Sales', value: 'sales' },
          { label: 'Technical Support', value: 'support' },
        ],
      },
      { id: uid(), type: 'textarea', name: 'message', label: 'Message', placeholder: 'How can we help?', required: true, width: 'full', rows: 5, minLength: 10, maxLength: 1000 },
      { id: uid(), type: 'checkbox', name: 'subscribe', label: 'Subscribe to our newsletter', required: false, width: 'full' },
    ],
  }),
  Registration: () => ({
    title: 'Create Account',
    submitLabel: 'Register',
    fields: [
      { id: uid(), type: 'text', name: 'username', label: 'Username', required: true, width: 'full', minLength: 3, maxLength: 20, pattern: '^[a-zA-Z0-9_]+$', helpText: 'Letters, numbers and underscores only.' },
      { id: uid(), type: 'email', name: 'email', label: 'Email', required: true, width: 'full' },
      { id: uid(), type: 'password', name: 'password', label: 'Password', required: true, width: 'half', minLength: 8 },
      { id: uid(), type: 'date', name: 'birthDate', label: 'Birth Date', required: false, width: 'half' },
      { id: uid(), type: 'number', name: 'age', label: 'Age', required: false, width: 'half', min: 13, max: 120 },
      {
        id: uid(),
        type: 'radio',
        name: 'plan',
        label: 'Plan',
        required: true,
        width: 'half',
        defaultValue: 'free',
        options: [
          { label: 'Free', value: 'free' },
          { label: 'Pro', value: 'pro' },
        ],
      },
      {
        id: uid(),
        type: 'checkboxGroup',
        name: 'interests',
        label: 'Interests',
        required: false,
        width: 'full',
        options: [
          { label: 'Frontend', value: 'frontend' },
          { label: 'Backend', value: 'backend' },
          { label: 'DevOps', value: 'devops' },
        ],
      },
      { id: uid(), type: 'checkbox', name: 'terms', label: 'I agree to the terms and conditions', required: true, width: 'full' },
    ],
  }),
  Empty: emptySchema,
};
