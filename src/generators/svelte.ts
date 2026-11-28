import type { FormSchema, GeneratedFile, Lang, StyleKit } from '../types';
import { KITS } from './kits';
import { MESSAGES } from './messages';
import { type Adapter, VALIDATE_SRC, buildRules, messagesDecl, componentName, esc, indent, initialValues, jsObj, renderForm } from './common';

const adapter: Adapter = {
  cls: 'class',
  forAttr: 'for',
  bind(f, opt) {
    switch (f.type) {
      case 'checkbox':
        return `name="${f.name}" bind:checked={values.${f.name}}`;
      case 'radio':
      case 'checkboxGroup':
        return `name="${f.name}" value="${esc(opt!.value)}" bind:group={values.${f.name}}`;
      case 'file':
        return `name="${f.name}" bind:files={values.${f.name}}`;
      default:
        return `name="${f.name}" bind:value={values.${f.name}}`;
    }
  },
  controlClass(f, base, invalid) {
    if (!base) return `class={errors.${f.name} ? '${invalid}' : ''}`;
    return `class="${base}{errors.${f.name} ? ' ${invalid}' : ''}"`;
  },
  error(f, cls) {
    return `{#if errors.${f.name}}\n  <div class="${cls}">{errors.${f.name}}</div>\n{/if}`;
  },
};

export function generateSvelte(schema: FormSchema, kitKey: StyleKit, lang: Lang = 'en'): GeneratedFile[] {
  const kit = KITS[kitKey];
  const name = componentName(schema);
  const markup = renderForm(schema, kit, adapter, 'onsubmit={handleSubmit} novalidate', lang);

  const script = [
    kit.setupNote ? `// ${kit.setupNote}` : null,
    `const initialValues = ${jsObj(initialValues(schema))};`,
    '',
    `const rules = ${jsObj(buildRules(schema))};`,
    '',
    messagesDecl(lang),
    '',
    VALIDATE_SRC,
    '',
    `let values = $state(structuredClone(initialValues));`,
    `let errors = $state({});`,
    '',
    `function handleSubmit(event) {
  event.preventDefault();
  errors = validate(values);
  if (Object.keys(errors).length === 0) {
    // ${MESSAGES[lang].todo}
    console.log('${MESSAGES[lang].submitted}', $state.snapshot(values));
  }
}`,
  ]
    .filter((l) => l !== null)
    .join('\n');

  const file = [
    '<script>',
    indent(script, 2),
    '</script>',
    '',
    markup,
    // :global() keeps rules for conditionally-rendered elements from being pruned as "unused".
    ...(kit.css ? ['', '<style>', indent(kit.css.trimEnd().replace(/^(\s*)(\.[^{\n]+?)\s*\{/gm, '$1:global($2) {'), 2), '</style>'] : []),
    '',
  ].join('\n');

  return [{ filename: `${name}.svelte`, language: 'svelte', content: file }];
}
