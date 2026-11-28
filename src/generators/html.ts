import type { Field, FormSchema, GeneratedFile, Lang, StyleKit } from '../types';
import { KITS } from './kits';
import { MESSAGES } from './messages';
import { type Adapter, VALIDATE_SRC, buildRules, messagesDecl, defaultList, esc, indent, jsObj, renderForm, sq } from './common';

const adapter: Adapter = {
  cls: 'class',
  forAttr: 'for',
  bind(f, opt) {
    const name = `name="${f.name}"`;
    switch (f.type) {
      case 'checkbox':
        return [name, f.defaultValue === 'true' && 'checked'].filter(Boolean).join(' ');
      case 'radio':
        return [name, `value="${esc(opt!.value)}"`, f.defaultValue === opt!.value && 'checked'].filter(Boolean).join(' ');
      case 'checkboxGroup':
        return [name, `value="${esc(opt!.value)}"`, defaultList(f).includes(opt!.value) && 'checked']
          .filter(Boolean)
          .join(' ');
      case 'textarea':
      case 'select':
      case 'file':
        return name;
      default:
        return f.defaultValue ? `${name} value="${esc(f.defaultValue)}"` : name;
    }
  },
  controlClass(f, base) {
    return base ? `class="${base}" data-control="${f.name}"` : `data-control="${f.name}"`;
  },
  error(f, cls) {
    return `<div class="${cls}" data-error-for="${f.name}" aria-live="polite"></div>`;
  },
  textareaInner: (f) => esc(f.defaultValue ?? ''),
  optionAttrs: (f, o) => (f.defaultValue === o.value ? ' selected' : ''),
};

function valueGetter(f: Field): string {
  const el = `form.elements[${sq(f.name)}]`;
  switch (f.type) {
    case 'checkbox':
      return `${el}.checked`;
    case 'checkboxGroup':
      return `Array.from(form.querySelectorAll('input[name="${f.name}"]:checked'), (el) => el.value)`;
    case 'file':
      return `Array.from(${el}.files)`;
    default:
      // For radio groups this is a RadioNodeList whose .value is the checked option.
      return `${el}.value`;
  }
}

export function generateHtml(schema: FormSchema, kitKey: StyleKit, lang: Lang = 'en'): GeneratedFile[] {
  const kit = KITS[kitKey];
  const form = renderForm(schema, kit, adapter, 'id="app-form" novalidate', lang);
  const invalidClasses = kit.invalid.split(' ').filter(Boolean);

  const script = [
    `const rules = ${jsObj(buildRules(schema))};`,
    '',
    messagesDecl(lang),
    '',
    VALIDATE_SRC,
    '',
    `const form = document.getElementById('app-form');`,
    `const INVALID_CLASSES = ${jsObj(invalidClasses)};`,
    '',
    `function getValues() {`,
    `  return {`,
    ...schema.fields.map((f) => `    ${f.name}: ${valueGetter(f)},`),
    `  };`,
    `}`,
    '',
    `function showErrors(errors) {
  for (const name of Object.keys(rules)) {
    const message = errors[name] || '';
    const target = form.querySelector('[data-error-for="' + name + '"]');
    if (target) target.textContent = message;
    form.querySelectorAll('[data-control="' + name + '"]').forEach((el) => {
      INVALID_CLASSES.forEach((cls) => el.classList.toggle(cls, Boolean(message)));
    });
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = getValues();
  const errors = validate(values);
  showErrors(errors);
  if (Object.keys(errors).length === 0) {
    // ${MESSAGES[lang].todo}
    console.log('${MESSAGES[lang].submitted}', values);
  }
});`,
  ].join('\n');

  const doc = [
    '<!DOCTYPE html>',
    `<html lang="${lang}">`,
    '<head>',
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `  <title>${esc(schema.title || 'Form')}</title>`,
    kit.head ? `  ${kit.head}` : null,
    kit.css ? `  <style>\n${indent(`body {\n  padding: 2rem 1rem;\n  background: #f8fafc;\n}\n${kit.css.trimEnd()}`, 4)}\n  </style>` : null,
    '</head>',
    `<body${kit.bodyClass ? ` class="${kit.bodyClass}"` : ''}${kit.bodyStyle ? ` style="${kit.bodyStyle}"` : ''}>`,
    indent(form, 2),
    '',
    '  <script>',
    indent(script, 4),
    '  </script>',
    '</body>',
    '</html>',
    '',
  ]
    .filter((l) => l !== null)
    .join('\n');

  return [{ filename: 'form.html', language: 'html', content: doc }];
}
