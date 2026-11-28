import type { FormSchema, Framework, GeneratedFile, Lang, StyleKit } from '../types';
import { generateAngular } from './angular';
import { generateHtml } from './html';
import { generateReact } from './react';
import { generateSvelte } from './svelte';
import { generateVue } from './vue';

export const FRAMEWORKS: { id: Framework; label: string }[] = [
  { id: 'html', label: 'HTML + JS' },
  { id: 'react', label: 'React' },
  { id: 'vue', label: 'Vue 3' },
  { id: 'angular', label: 'Angular' },
  { id: 'svelte', label: 'Svelte 5' },
  { id: 'json', label: 'JSON Schema' },
];

export function generate(framework: Framework, schema: FormSchema, kit: StyleKit, lang: Lang = 'en'): GeneratedFile[] {
  switch (framework) {
    case 'html':
      return generateHtml(schema, kit, lang);
    case 'react':
      return generateReact(schema, kit, lang);
    case 'vue':
      return generateVue(schema, kit, lang);
    case 'angular':
      return generateAngular(schema, kit, lang);
    case 'svelte':
      return generateSvelte(schema, kit, lang);
    case 'json':
      return [{ filename: 'form-schema.json', language: 'json', content: JSON.stringify(schema, null, 2) + '\n' }];
  }
}
