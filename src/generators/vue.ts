import type { FormSchema, GeneratedFile, Lang, StyleKit } from '../types';
import { KITS } from './kits';
import { MESSAGES } from './messages';
import { type Adapter, VALIDATE_SRC, buildRules, messagesDecl, componentName, esc, hasType, indent, initialValues, jsObj, renderForm } from './common';

const adapter: Adapter = {
  cls: 'class',
  forAttr: 'for',
  bind(f, opt) {
    switch (f.type) {
      case 'radio':
      case 'checkboxGroup':
        return `name="${f.name}" value="${esc(opt!.value)}" v-model="values.${f.name}"`;
      case 'file':
        return `name="${f.name}" @change="onFile('${f.name}', $event)"`;
      default:
        return `name="${f.name}" v-model="values.${f.name}"`;
    }
  },
  controlClass(f, base, invalid) {
    const dynamic = `:class="{ '${invalid}': errors.${f.name} }"`;
    return base ? `class="${base}" ${dynamic}` : dynamic;
  },
  error(f, cls) {
    return `<div v-if="errors.${f.name}" class="${cls}">{{ errors.${f.name} }}</div>`;
  },
};

export function generateVue(schema: FormSchema, kitKey: StyleKit, lang: Lang = 'en'): GeneratedFile[] {
  const kit = KITS[kitKey];
  const name = componentName(schema);
  const markup = renderForm(schema, kit, adapter, '@submit.prevent="handleSubmit" novalidate', lang);

  const script = [
    kit.setupNote ? `// ${kit.setupNote}` : null,
    `import { reactive, ref } from 'vue';`,
    '',
    `const initialValues = ${jsObj(initialValues(schema))};`,
    '',
    `const rules = ${jsObj(buildRules(schema))};`,
    '',
    messagesDecl(lang),
    '',
    VALIDATE_SRC,
    '',
    `const values = reactive(structuredClone(initialValues));`,
    `const errors = ref({});`,
    ...(hasType(schema, 'file')
      ? ['', `function onFile(name, event) {\n  values[name] = Array.from(event.target.files);\n}`]
      : []),
    '',
    `function handleSubmit() {
  errors.value = validate(values);
  if (Object.keys(errors.value).length === 0) {
    // ${MESSAGES[lang].todo}
    console.log('${MESSAGES[lang].submitted}', { ...values });
  }
}`,
  ]
    .filter((l) => l !== null)
    .join('\n');

  const sfc = [
    '<script setup>',
    script,
    '</script>',
    '',
    '<template>',
    indent(markup, 2),
    '</template>',
    ...(kit.css ? ['', '<style scoped>', kit.css.trimEnd(), '</style>'] : []),
    '',
  ].join('\n');

  return [{ filename: `${name}.vue`, language: 'vue', content: sfc }];
}
