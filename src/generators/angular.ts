import type { Field, FormSchema, GeneratedFile, Lang, StyleKit } from '../types';
import { supportsLength, supportsPattern } from '../fields';
import { KITS } from './kits';
import { MESSAGES as GEN_MESSAGES } from './messages';
import { type Adapter, componentName, esc, hasType, indent, initialValue, jsObj, kebabCase, renderForm, sq } from './common';

const adapter: Adapter = {
  cls: 'class',
  forAttr: 'for',
  bind(f, opt) {
    switch (f.type) {
      case 'radio':
        return `formControlName="${f.name}" value="${esc(opt!.value)}"`;
      case 'checkboxGroup':
        return `value="${esc(opt!.value)}" [checked]="isChecked('${f.name}', ${esc(sq(opt!.value))})" (change)="toggleOption('${f.name}', ${esc(sq(opt!.value))})"`;
      case 'file':
        return `(change)="onFile('${f.name}', $event)"`;
      default:
        return `formControlName="${f.name}"`;
    }
  },
  controlClass(f, base, invalid) {
    // Ivy merges a static `class` attribute with a `[class]` binding.
    const dynamic = `[class]="isInvalid('${f.name}') ? '${invalid}' : ''"`;
    return base ? `class="${base}" ${dynamic}` : dynamic;
  },
  error(f, cls) {
    return `@if (isInvalid('${f.name}')) {\n  <div class="${cls}">{{ errorFor('${f.name}') }}</div>\n}`;
  },
};

function validators(f: Field): string[] {
  const v: string[] = [];
  if (f.required) v.push(f.type === 'checkbox' ? 'Validators.requiredTrue' : 'Validators.required');
  if (supportsLength(f.type)) {
    if (f.minLength != null) v.push(`Validators.minLength(${f.minLength})`);
    if (f.maxLength != null) v.push(`Validators.maxLength(${f.maxLength})`);
  }
  if (f.type === 'email') v.push('Validators.email');
  if (f.type === 'url') v.push('urlValidator');
  if (f.type === 'number') {
    if (f.min != null) v.push(`Validators.min(${f.min})`);
    if (f.max != null) v.push(`Validators.max(${f.max})`);
  }
  if (supportsPattern(f.type) && f.pattern) v.push(`Validators.pattern(${sq(f.pattern)})`);
  return v;
}

function controlInit(f: Field): string {
  const value = initialValue(f);
  if (f.type === 'checkboxGroup') return `${jsObj(value)} as string[]`;
  if (f.type === 'file') return 'null as File[] | null';
  return jsObj(value);
}

export function generateAngular(schema: FormSchema, kitKey: StyleKit, lang: Lang = 'en'): GeneratedFile[] {
  const kit = KITS[kitKey];
  const name = componentName(schema);
  const base = kebabCase(name).replace(/-form$/, '') + '-form';
  const className = name + 'Component';
  const hasUrl = hasType(schema, 'url');

  const controls = schema.fields
    .map((f) => `${f.name}: [${controlInit(f)}, [${validators(f).join(', ')}]],`)
    .join('\n');
  const labels = Object.fromEntries(schema.fields.map((f) => [f.name, f.label]));

  const methods: string[] = [
    `isInvalid(name: string): boolean {
  const control = this.form.get(name);
  return !!control && control.invalid && (control.touched || this.submitted);
}`,
    `errorFor(name: string): string {
  const errors = this.form.get(name)?.errors;
  if (!errors) return '';
  const label = LABELS[name];
  if (errors['required']) return format(MESSAGES.required, label);
  if (errors['minlength']) return format(MESSAGES.minLength, label, errors['minlength'].requiredLength);
  if (errors['maxlength']) return format(MESSAGES.maxLength, label, errors['maxlength'].requiredLength);
  if (errors['email']) return format(MESSAGES.email, label);
  if (errors['url']) return format(MESSAGES.url, label);
  if (errors['min']) return format(MESSAGES.min, label, errors['min'].min);
  if (errors['max']) return format(MESSAGES.max, label, errors['max'].max);
  if (errors['pattern']) return format(MESSAGES.pattern, label);
  return format(MESSAGES.invalid, label);
}`,
  ];
  if (hasType(schema, 'checkboxGroup')) {
    methods.push(`isChecked(name: string, option: string): boolean {
  return (this.form.get(name)?.value as string[]).includes(option);
}`);
    methods.push(`toggleOption(name: string, option: string): void {
  const control = this.form.get(name)!;
  const list = control.value as string[];
  control.setValue(list.includes(option) ? list.filter((v) => v !== option) : [...list, option]);
  control.markAsTouched();
}`);
  }
  if (hasType(schema, 'file')) {
    methods.push(`onFile(name: string, event: Event): void {
  const input = event.target as HTMLInputElement;
  const control = this.form.get(name)!;
  control.setValue(input.files?.length ? Array.from(input.files) : null);
  control.markAsTouched();
}`);
  }
  methods.push(`onSubmit(): void {
  this.submitted = true;
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }
  // ${GEN_MESSAGES[lang].todo}
  console.log('${GEN_MESSAGES[lang].submitted}', this.form.getRawValue());
}`);

  const ts = [
    kit.setupNote ? `// ${kit.setupNote}` : null,
    `import { Component, inject } from '@angular/core';`,
    `import { ${hasUrl ? 'AbstractControl, ' : ''}FormBuilder, ReactiveFormsModule, ${hasUrl ? 'ValidationErrors, ' : ''}Validators } from '@angular/forms';`,
    '',
    `const LABELS: Record<string, string> = ${jsObj(labels)};`,
    '',
    `const MESSAGES = ${jsObj(GEN_MESSAGES[lang].validation)};`,
    '',
    `function format(template: string, label: string, n?: number): string {
  return template.replace('{label}', label).replace('{n}', String(n));
}`,
    ...(hasUrl
      ? [
          '',
          `function urlValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  try {
    new URL(control.value);
    return null;
  } catch {
    return { url: true };
  }
}`,
        ]
      : []),
    '',
    `@Component({`,
    `  selector: 'app-${base}',`,
    `  standalone: true,`,
    `  imports: [ReactiveFormsModule],`,
    `  templateUrl: './${base}.component.html',`,
    kit.css ? `  styleUrl: './${base}.component.css',` : null,
    `})`,
    `export class ${className} {`,
    `  private fb = inject(FormBuilder);`,
    `  submitted = false;`,
    '',
    `  form = this.fb.group({`,
    indent(controls, 4),
    `  });`,
    '',
    indent(methods.join('\n\n'), 2),
    `}`,
    '',
  ]
    .filter((l) => l !== null)
    .join('\n');

  const html = renderForm(schema, kit, adapter, '[formGroup]="form" (ngSubmit)="onSubmit()" novalidate', lang) + '\n';

  const files: GeneratedFile[] = [
    { filename: `${base}.component.ts`, language: 'typescript', content: ts },
    { filename: `${base}.component.html`, language: 'html', content: html },
  ];
  if (kit.css) files.push({ filename: `${base}.component.css`, language: 'css', content: kit.css });
  return files;
}
