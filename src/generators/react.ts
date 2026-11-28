import type { FormSchema, GeneratedFile, Lang, StyleKit } from '../types';
import { KITS } from './kits';
import { MESSAGES } from './messages';
import {
  type Adapter,
  VALIDATE_SRC,
  buildRules,
  messagesDecl,
  componentName,
  esc,
  hasType,
  indent,
  initialValues,
  jsObj,
  renderForm,
} from './common';

const adapter: Adapter = {
  cls: 'className',
  forAttr: 'htmlFor',
  bind(f, opt) {
    const v = `values.${f.name}`;
    switch (f.type) {
      case 'checkbox':
        return `name="${f.name}" checked={${v}} onChange={handleChange}`;
      case 'radio':
        return `name="${f.name}" value="${esc(opt!.value)}" checked={${v} === ${JSON.stringify(opt!.value)}} onChange={handleChange}`;
      case 'checkboxGroup':
        return `name="${f.name}" value="${esc(opt!.value)}" checked={${v}.includes(${JSON.stringify(opt!.value)})} onChange={() => toggleOption('${f.name}', ${JSON.stringify(opt!.value)})}`;
      case 'file':
        return `name="${f.name}" onChange={handleChange}`;
      default:
        return `name="${f.name}" value={${v}} onChange={handleChange}`;
    }
  },
  controlClass(f, base, invalid) {
    if (!base) return `className={errors.${f.name} ? '${invalid}' : undefined}`;
    return `className={'${base}' + (errors.${f.name} ? ' ${invalid}' : '')}`;
  },
  error(f, cls) {
    return `{errors.${f.name} && <div className="${cls}">{errors.${f.name}}</div>}`;
  },
};

export function generateReact(schema: FormSchema, kitKey: StyleKit, lang: Lang = 'en'): GeneratedFile[] {
  const kit = KITS[kitKey];
  const name = componentName(schema);
  const markup = renderForm(schema, kit, adapter, 'onSubmit={handleSubmit} noValidate', lang);

  const helpers: string[] = [];
  if (hasType(schema, 'checkboxGroup')) {
    helpers.push(`const toggleOption = (name, option) => {
  setValues((prev) => {
    const list = prev[name];
    return {
      ...prev,
      [name]: list.includes(option) ? list.filter((v) => v !== option) : [...list, option],
    };
  });
};`);
  }

  const code = [
    kit.setupNote ? `// ${kit.setupNote}` : '',
    `import { useState } from 'react';`,
    kitKey === 'plain' ? `import './${name}.css';` : '',
    '',
    `const initialValues = ${jsObj(initialValues(schema))};`,
    '',
    `const rules = ${jsObj(buildRules(schema))};`,
    '',
    messagesDecl(lang),
    '',
    VALIDATE_SRC,
    '',
    `export default function ${name}() {`,
    `  const [values, setValues] = useState(initialValues);`,
    `  const [errors, setErrors] = useState({});`,
    '',
    indent(
      `const handleChange = (event) => {
  const { name, type, value, checked, files } = event.target;
  const next = type === 'checkbox' ? checked : type === 'file' ? Array.from(files) : value;
  setValues((prev) => ({ ...prev, [name]: next }));
};`,
      2,
    ),
    ...helpers.map((h) => '\n' + indent(h, 2)),
    '',
    indent(
      `const handleSubmit = (event) => {
  event.preventDefault();
  const nextErrors = validate(values);
  setErrors(nextErrors);
  if (Object.keys(nextErrors).length === 0) {
    // ${MESSAGES[lang].todo}
    console.log('${MESSAGES[lang].submitted}', values);
  }
};`,
      2,
    ),
    '',
    `  return (`,
    indent(markup, 4),
    `  );`,
    `}`,
    '',
  ]
    .filter((l, i) => !(i < 3 && l === ''))
    .join('\n');

  const files: GeneratedFile[] = [{ filename: `${name}.jsx`, language: 'jsx', content: code }];
  if (kit.css) files.push({ filename: `${name}.css`, language: 'css', content: kit.css });
  return files;
}
