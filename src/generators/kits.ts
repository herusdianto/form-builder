import type { StyleKit } from '../types';

export interface Kit {
  name: string;
  /** Docs URL, shown in the UI. */
  url: string;
  form: string;
  title: string;
  grid: string;
  colFull: string;
  colHalf: string;
  fieldset: string;
  legend: string;
  label: string;
  required: string;
  input: string;
  select: string;
  textarea: string;
  file: string;
  checkWrap: string;
  checkInput: string;
  /** Radio input class when it differs from checkInput. */
  radioInput?: string;
  checkLabel: string;
  /** Wrapper element class around <select>. */
  selectWrap?: string;
  help: string;
  error: string;
  actions: string;
  button: string;
  /** Class(es) appended to a control when it has a validation error. */
  invalid: string;
  /** Extra markup for <head> in standalone HTML (CDN). */
  head?: string;
  bodyClass?: string;
  /** Inline body style for standalone HTML when the framework has no spacing utilities. */
  bodyStyle?: string;
  /** Stylesheet shipped alongside the component (plain kit only). */
  css?: string;
  setupNote?: string;
}

const PLAIN_CSS = `.form {
  max-width: 640px;
  margin: 0 auto;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  color: #1f2937;
}
.form-title {
  margin: 0 0 1.5rem;
  font-size: 1.5rem;
}
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}
.form-col-full {
  grid-column: 1 / -1;
}
.form-col-half {
  grid-column: span 1;
}
@media (max-width: 600px) {
  .form-col-half {
    grid-column: 1 / -1;
  }
}
.form-fieldset {
  border: 0;
  padding: 0;
  margin: 0;
  min-width: 0;
}
.form-label {
  display: block;
  padding: 0;
  margin-bottom: 0.35rem;
  font-size: 0.9rem;
  font-weight: 600;
}
.form-required {
  color: #dc2626;
}
.form-input {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 0.55rem 0.7rem;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #fff;
  font: inherit;
  color: inherit;
}
.form-input:focus {
  outline: 2px solid #4f46e5;
  outline-offset: 0;
  border-color: #4f46e5;
}
.form-input.is-invalid {
  border-color: #dc2626;
}
.form-check {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0.3rem 0;
}
.form-check-label {
  font-size: 0.95rem;
}
.form-help {
  display: block;
  margin-top: 0.3rem;
  font-size: 0.8rem;
  color: #6b7280;
}
.form-error {
  margin-top: 0.3rem;
  font-size: 0.8rem;
  color: #dc2626;
}
.form-actions {
  margin-top: 1.5rem;
}
.form-button {
  padding: 0.6rem 1.25rem;
  border: 0;
  border-radius: 6px;
  background: #4f46e5;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.form-button:hover {
  background: #4338ca;
}
`;

const TW_CONTROL =
  'block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500';

export const KITS: Record<StyleKit, Kit> = {
  plain: {
    name: 'Plain CSS',
    url: '',
    form: 'form',
    title: 'form-title',
    grid: 'form-grid',
    colFull: 'form-col-full',
    colHalf: 'form-col-half',
    fieldset: 'form-fieldset',
    legend: 'form-label',
    label: 'form-label',
    required: 'form-required',
    input: 'form-input',
    select: 'form-input',
    textarea: 'form-input',
    file: 'form-input',
    checkWrap: 'form-check',
    checkInput: 'form-check-input',
    checkLabel: 'form-check-label',
    help: 'form-help',
    error: 'form-error',
    actions: 'form-actions',
    button: 'form-button',
    invalid: 'is-invalid',
    css: PLAIN_CSS,
  },
  bootstrap: {
    name: 'Bootstrap 5',
    url: 'https://getbootstrap.com/docs/5.3/forms/overview/',
    form: 'container',
    title: 'h3 mb-4',
    grid: 'row g-3',
    colFull: 'col-12',
    colHalf: 'col-md-6',
    fieldset: '',
    legend: 'form-label fs-6',
    label: 'form-label',
    required: 'text-danger',
    input: 'form-control',
    select: 'form-select',
    textarea: 'form-control',
    file: 'form-control',
    checkWrap: 'form-check',
    checkInput: 'form-check-input',
    checkLabel: 'form-check-label',
    help: 'form-text',
    error: 'invalid-feedback d-block',
    actions: 'mt-4',
    button: 'btn btn-primary',
    invalid: 'is-invalid',
    head: '<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />',
    bodyClass: 'py-5',
    setupNote: 'Requires Bootstrap 5 CSS (npm i bootstrap, then import "bootstrap/dist/css/bootstrap.min.css").',
  },
  tailwind: {
    name: 'Tailwind CSS',
    url: 'https://tailwindcss.com/',
    form: 'mx-auto max-w-2xl',
    title: 'mb-6 text-2xl font-semibold text-gray-900',
    grid: 'grid grid-cols-1 gap-4 md:grid-cols-2',
    colFull: 'md:col-span-2',
    colHalf: '',
    fieldset: '',
    legend: 'mb-1 block text-sm font-medium text-gray-700',
    label: 'mb-1 block text-sm font-medium text-gray-700',
    required: 'text-red-600',
    input: TW_CONTROL,
    select: TW_CONTROL,
    textarea: TW_CONTROL,
    file: 'block w-full text-sm text-gray-700 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:font-medium file:text-indigo-700',
    checkWrap: 'flex items-center gap-2 py-0.5',
    checkInput: 'h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500',
    checkLabel: 'text-sm text-gray-700',
    help: 'mt-1 block text-xs text-gray-500',
    error: 'mt-1 text-sm text-red-600',
    actions: 'mt-6',
    button:
      'rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
    invalid: '!border-red-500',
    head: '<script src="https://cdn.tailwindcss.com"></script>',
    bodyClass: 'bg-gray-50 p-6',
    setupNote: 'Requires Tailwind CSS configured in your project (https://tailwindcss.com/docs/installation).',
  },
  bulma: {
    name: 'Bulma',
    url: 'https://bulma.io/documentation/form/',
    form: 'container is-max-tablet',
    title: 'title is-4',
    grid: 'columns is-multiline',
    colFull: 'column is-full',
    colHalf: 'column is-half',
    fieldset: '',
    legend: 'label',
    label: 'label',
    required: 'has-text-danger',
    input: 'input',
    select: '',
    selectWrap: 'select is-fullwidth',
    textarea: 'textarea',
    file: '',
    checkWrap: 'mb-1',
    checkInput: 'mr-2',
    checkLabel: 'checkbox',
    radioInput: 'mr-2',
    help: 'help',
    error: 'help is-danger',
    actions: 'mt-5',
    button: 'button is-primary',
    invalid: 'is-danger',
    head: '<link href="https://cdn.jsdelivr.net/npm/bulma@1.0.2/css/bulma.min.css" rel="stylesheet" />',
    bodyClass: 'section',
    setupNote: 'Requires Bulma CSS (npm i bulma, then import "bulma/css/bulma.min.css").',
  },
  foundation: {
    name: 'Foundation 6',
    url: 'https://get.foundation/sites/docs/forms.html',
    form: 'grid-container',
    title: 'h4',
    grid: 'grid-x grid-margin-x',
    colFull: 'cell small-12',
    colHalf: 'cell small-12 medium-6',
    fieldset: '',
    legend: '',
    label: '',
    required: '',
    input: '',
    select: '',
    textarea: '',
    file: '',
    checkWrap: '',
    checkInput: '',
    checkLabel: '',
    help: 'help-text',
    error: 'form-error is-visible',
    actions: '',
    button: 'button',
    invalid: 'is-invalid-input',
    head: '<link href="https://cdn.jsdelivr.net/npm/foundation-sites@6.8.1/dist/css/foundation.min.css" rel="stylesheet" />',
    bodyClass: '',
    bodyStyle: 'padding: 3rem 0',
    setupNote: 'Requires Foundation for Sites CSS (npm i foundation-sites, then import "foundation-sites/dist/css/foundation.min.css").',
  },
  uikit: {
    name: 'UIkit 3',
    url: 'https://getuikit.com/docs/form',
    form: 'uk-container uk-container-small',
    title: 'uk-h3',
    grid: 'uk-grid uk-grid-small',
    colFull: 'uk-width-1-1 uk-margin-small-bottom',
    colHalf: 'uk-width-1-2@s uk-margin-small-bottom',
    fieldset: 'uk-fieldset',
    legend: 'uk-form-label',
    label: 'uk-form-label',
    required: 'uk-text-danger',
    input: 'uk-input',
    select: 'uk-select',
    textarea: 'uk-textarea',
    file: '',
    checkWrap: 'uk-margin-small-bottom',
    checkInput: 'uk-checkbox',
    radioInput: 'uk-radio',
    checkLabel: 'uk-margin-small-left',
    help: 'uk-text-meta',
    error: 'uk-text-danger uk-text-small',
    actions: 'uk-margin-top',
    button: 'uk-button uk-button-primary',
    invalid: 'uk-form-danger',
    head: '<link href="https://cdn.jsdelivr.net/npm/uikit@3.21.13/dist/css/uikit.min.css" rel="stylesheet" />',
    bodyClass: 'uk-section',
    setupNote: 'Requires UIkit CSS (npm i uikit, then import "uikit/dist/css/uikit.min.css").',
  },
  daisyui: {
    name: 'DaisyUI',
    url: 'https://daisyui.com/components/input/',
    form: 'mx-auto max-w-2xl',
    title: 'mb-6 text-2xl font-bold',
    grid: 'grid grid-cols-1 gap-4 md:grid-cols-2',
    colFull: 'md:col-span-2',
    colHalf: '',
    fieldset: '',
    legend: 'mb-1 block text-sm font-medium',
    label: 'mb-1 block text-sm font-medium',
    required: 'text-error',
    input: 'input input-bordered w-full',
    select: 'select select-bordered w-full',
    textarea: 'textarea textarea-bordered w-full',
    file: 'file-input file-input-bordered w-full',
    checkWrap: 'flex items-center gap-2 py-1',
    checkInput: 'checkbox checkbox-primary checkbox-sm',
    radioInput: 'radio radio-primary radio-sm',
    checkLabel: 'label-text',
    help: 'label-text-alt mt-1 block opacity-70',
    error: 'mt-1 text-sm text-error',
    actions: 'mt-6',
    button: 'btn btn-primary',
    invalid: '!border-red-500',
    head: '<link href="https://cdn.jsdelivr.net/npm/daisyui@4.12.10/dist/full.min.css" rel="stylesheet" />\n  <script src="https://cdn.tailwindcss.com"></script>',
    bodyClass: 'bg-base-200 p-6',
    setupNote: 'Requires Tailwind CSS with the DaisyUI plugin (https://daisyui.com/docs/install/).',
  },
};
