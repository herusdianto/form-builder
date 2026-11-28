import type { Field, FieldOption, FormSchema, Lang } from '../types';
import { MESSAGES } from './messages';
import { supportsLength, supportsPattern, toIdentifier } from '../fields';
import type { Kit } from './kits';

/* ------------------------------------------------------------------ */
/* String helpers                                                      */
/* ------------------------------------------------------------------ */

/** Escapes text for HTML / JSX / Vue / Svelte / Angular templates. */
export const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\{/g, '&#123;')
    .replace(/\}/g, '&#125;');

/** Single-quoted JS string literal. */
export const sq = (s: string) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/** Pretty JS object literal (unquoted identifier keys, single-quoted strings where safe). */
export function jsObj(value: unknown, depth = 0): string {
  const pad = '  '.repeat(depth + 1);
  const end = '  '.repeat(depth);
  if (typeof value === 'string') return value.includes("'") ? JSON.stringify(value) : sq(value);
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    if (value.every((v) => v === null || typeof v !== 'object')) return `[${value.map((v) => jsObj(v)).join(', ')}]`;
    return `[\n${value.map((v) => pad + jsObj(v, depth + 1)).join(',\n')},\n${end}]`;
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined);
    if (!entries.length) return '{}';
    const key = (k: string) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : sq(k));
    return `{\n${entries.map(([k, v]) => `${pad}${key(k)}: ${jsObj(v, depth + 1)}`).join(',\n')},\n${end}}`;
  }
  return JSON.stringify(value) ?? 'undefined';
}

export function indent(text: string, spaces: number): string {
  const pad = ' '.repeat(spaces);
  return text
    .split('\n')
    .map((l) => (l.length ? pad + l : l))
    .join('\n');
}

export function pascalCase(s: string): string {
  const id = toIdentifier(s);
  return id.charAt(0).toUpperCase() + id.slice(1);
}

export function kebabCase(s: string): string {
  return toIdentifier(s)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
}

export function componentName(schema: FormSchema): string {
  const base = pascalCase(schema.title || 'Form');
  return /form$/i.test(base) ? base : `${base}Form`;
}

export const attrs = (...parts: (string | false | undefined | null)[]) => parts.filter(Boolean).join(' ');

/** `<tag attr...>` without a stray space when there are no attributes. */
const open = (tag: string, ...parts: (string | false | undefined | null)[]) => {
  const a = attrs(...parts);
  return a ? `<${tag} ${a}>` : `<${tag}>`;
};

/* ------------------------------------------------------------------ */
/* Values & rules                                                      */
/* ------------------------------------------------------------------ */

export function defaultList(f: Field): string[] {
  return (f.defaultValue ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function initialValue(f: Field): unknown {
  switch (f.type) {
    case 'checkbox':
      return f.defaultValue === 'true';
    case 'checkboxGroup':
      return defaultList(f);
    case 'file':
      return null;
    default:
      return f.defaultValue ?? '';
  }
}

export function initialValues(schema: FormSchema): Record<string, unknown> {
  return Object.fromEntries(schema.fields.map((f) => [f.name, initialValue(f)]));
}

export interface Rule {
  label: string;
  type: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
}

export function buildRules(schema: FormSchema): Record<string, Rule> {
  const rules: Record<string, Rule> = {};
  for (const f of schema.fields) {
    const r: Rule = { label: f.label, type: f.type };
    if (f.required) r.required = true;
    if (supportsLength(f.type)) {
      if (f.minLength != null) r.minLength = f.minLength;
      if (f.maxLength != null) r.maxLength = f.maxLength;
    }
    if (f.type === 'number') {
      if (f.min != null) r.min = f.min;
      if (f.max != null) r.max = f.max;
    }
    if (supportsPattern(f.type) && f.pattern) r.pattern = f.pattern;
    rules[f.name] = r;
  }
  return rules;
}

/**
 * Framework-agnostic validator emitted into generated JS code.
 * The builder's live preview evaluates this exact source, so preview == generated behaviour.
 */
export const VALIDATE_SRC = String.raw`function isValidUrl(text) {
  try {
    new URL(text);
    return true;
  } catch {
    return false;
  }
}

function formatMessage(key, rule, n) {
  return messages[key].replace('{label}', rule.label).replace('{n}', n);
}

function validate(values) {
  const errors = {};
  for (const [name, rule] of Object.entries(rules)) {
    const value = values[name];
    const isEmpty =
      value == null ||
      value === '' ||
      value === false ||
      (typeof value === 'object' && 'length' in value && value.length === 0);

    if (isEmpty) {
      if (rule.required) errors[name] = formatMessage('required', rule);
      continue;
    }

    const text = String(value);
    if (rule.minLength != null && text.length < rule.minLength) {
      errors[name] = formatMessage('minLength', rule, rule.minLength);
    } else if (rule.maxLength != null && text.length > rule.maxLength) {
      errors[name] = formatMessage('maxLength', rule, rule.maxLength);
    } else if (rule.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
      errors[name] = formatMessage('email', rule);
    } else if (rule.type === 'url' && !isValidUrl(text)) {
      errors[name] = formatMessage('url', rule);
    } else if (rule.type === 'number' && Number.isNaN(Number(value))) {
      errors[name] = formatMessage('number', rule);
    } else if (rule.min != null && Number(value) < rule.min) {
      errors[name] = formatMessage('min', rule, rule.min);
    } else if (rule.max != null && Number(value) > rule.max) {
      errors[name] = formatMessage('max', rule, rule.max);
    } else if (rule.pattern && !new RegExp(rule.pattern).test(text)) {
      errors[name] = formatMessage('pattern', rule);
    }
  }
  return errors;
}`;

/** `const messages = {...}` declaration for the given language (JS generators). */
export function messagesDecl(lang: Lang): string {
  const { invalid: _unused, ...used } = MESSAGES[lang].validation;
  return `const messages = ${jsObj(used)};`;
}

export type Validator = (values: Record<string, unknown>) => Record<string, string>;

export function createValidator(schema: FormSchema, lang: Lang = 'en'): Validator {
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  return new Function('rules', 'messages', `${VALIDATE_SRC}\nreturn validate;`)(
    buildRules(schema),
    MESSAGES[lang].validation,
  ) as Validator;
}

/* ------------------------------------------------------------------ */
/* Template rendering                                                  */
/* ------------------------------------------------------------------ */

/** Framework-specific bits plugged into the shared markup renderer. */
export interface Adapter {
  cls: 'class' | 'className';
  forAttr: 'for' | 'htmlFor';
  /** Attributes that bind the control to state (name, value, events...). */
  bind(f: Field, opt?: FieldOption): string;
  /** Class attribute(s) for a control that can display an invalid state. */
  controlClass(f: Field, base: string, invalid: string): string;
  /** Markup that shows the field's error message. */
  error(f: Field, cls: string): string;
  textareaInner?(f: Field): string;
  optionAttrs?(f: Field, opt: FieldOption): string;
}

function renderField(f: Field, kit: Kit, a: Adapter, lang: Lang): string[] {
  const c = (v: string) => (v ? `${a.cls}="${v}"` : '');
  const col = f.width === 'half' ? kit.colHalf : kit.colFull;
  const req = f.required ? ` <span ${c(kit.required)}>*</span>` : '';
  const label = esc(f.label);
  const id = f.name;
  const ph = f.placeholder ? `placeholder="${esc(f.placeholder)}"` : '';
  const help = f.helpText ? [`<small ${c(kit.help)}>${esc(f.helpText)}</small>`] : [];
  const error = a.error(f, kit.error).split('\n');
  const tail = [...help, ...error];
  const wrap = (open: string, close: string, body: string[]) => [open, ...indent(body.join('\n'), 2).split('\n'), close];

  switch (f.type) {
    case 'checkbox':
      return wrap(open('div', c(col)), '</div>', [
        open('div', c(kit.checkWrap)),
        `  <input ${attrs('type="checkbox"', `id="${id}"`, c(kit.checkInput), a.bind(f))} />`,
        `  <label ${attrs(a.forAttr + `="${id}"`, c(kit.checkLabel))}>${label}${req}</label>`,
        `</div>`,
        ...tail,
      ]);
    case 'radio':
    case 'checkboxGroup': {
      const inputType = f.type === 'radio' ? 'radio' : 'checkbox';
      const inputClass = f.type === 'radio' ? (kit.radioInput ?? kit.checkInput) : kit.checkInput;
      const opts = (f.options ?? []).flatMap((o, i) => [
        open('div', c(kit.checkWrap)),
        `  <input ${attrs(`type="${inputType}"`, `id="${id}_${i}"`, c(inputClass), a.bind(f, o))} />`,
        `  <label ${attrs(a.forAttr + `="${id}_${i}"`, c(kit.checkLabel))}>${esc(o.label)}</label>`,
        `</div>`,
      ]);
      const fsClass = [kit.fieldset, col].filter(Boolean).join(' ');
      return wrap(open('fieldset', c(fsClass)), '</fieldset>', [
        `${open('legend', c(kit.legend))}${label}${req}</legend>`,
        ...opts,
        ...tail,
      ]);
    }
    default: {
      const lbl = `<label ${attrs(a.forAttr + `="${id}"`, c(kit.label))}>${label}${req}</label>`;
      const cc = (base: string) => a.controlClass(f, base, kit.invalid);
      let control: string[];
      if (f.type === 'textarea') {
        control = [
          `<textarea ${attrs(`id="${id}"`, cc(kit.textarea), a.bind(f), ph, `rows="${f.rows ?? 4}"`)}>${a.textareaInner?.(f) ?? ''}</textarea>`,
        ];
      } else if (f.type === 'select') {
        control = [
          `<select ${attrs(`id="${id}"`, cc(kit.select), a.bind(f))}>`,
          `  <option value="">${esc(f.placeholder || MESSAGES[lang].selectPlaceholder)}</option>`,
          ...(f.options ?? []).map(
            (o) => `  <option value="${esc(o.value)}"${a.optionAttrs?.(f, o) ?? ''}>${esc(o.label)}</option>`,
          ),
          `</select>`,
        ];
        // Some frameworks (e.g. Bulma) style selects through a wrapper element.
        if (kit.selectWrap) control = [open('div', c(kit.selectWrap)), ...control.map((l) => '  ' + l), '</div>'];
      } else if (f.type === 'file') {
        control = [`<input ${attrs('type="file"', `id="${id}"`, cc(kit.file), a.bind(f))} />`];
      } else {
        const range =
          f.type === 'number' ? [f.min != null && `min="${f.min}"`, f.max != null && `max="${f.max}"`] : [];
        control = [
          `<input ${attrs(`type="${f.type}"`, `id="${id}"`, cc(kit.input), a.bind(f), ph, ...range)} />`,
        ];
      }
      return wrap(open('div', c(col)), '</div>', [lbl, ...control, ...tail]);
    }
  }
}

/**
 * Renders the full <form> element.
 * @param formAttrs framework-specific attributes for the <form> tag (submit handler, novalidate...)
 */
export function renderForm(schema: FormSchema, kit: Kit, a: Adapter, formAttrs: string, lang: Lang = 'en'): string {
  const c = (v: string) => (v ? `${a.cls}="${v}"` : '');
  const fields = schema.fields.flatMap((f) => renderField(f, kit, a, lang));
  const lines = [
    open('form', c(kit.form), formAttrs),
    ...(schema.title ? [`  ${open('h2', c(kit.title))}${esc(schema.title)}</h2>`] : []),
    `  ${open('div', c(kit.grid))}`,
    ...indent(fields.join('\n'), 4).split('\n'),
    `  </div>`,
    `  ${open('div', c(kit.actions))}`,
    `    <button ${attrs('type="submit"', c(kit.button))}>${esc(schema.submitLabel || 'Submit')}</button>`,
    `  </div>`,
    `</form>`,
  ];
  return lines.join('\n');
}

export const hasType = (schema: FormSchema, ...types: Field['type'][]) =>
  schema.fields.some((f) => types.includes(f.type));

