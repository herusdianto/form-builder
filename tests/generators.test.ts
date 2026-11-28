import { describe, expect, it } from 'vitest';
import { parse as babelParse } from '@babel/parser';
import { compileScript, compileTemplate, parse as parseSfc } from '@vue/compiler-sfc';
import { compile as compileSvelte } from 'svelte/compiler';
import { TEMPLATES, createField, toIdentifier } from '../src/fields';
import { FIELD_TYPES } from '../src/fields';
import { generate } from '../src/generators';
import { createValidator, jsObj } from '../src/generators/common';
import { KITS as STYLE_KITS } from '../src/generators/kits';
import type { FormSchema, Lang, StyleKit } from '../src/types';

const KITS = Object.keys(STYLE_KITS) as StyleKit[];
const LANGS: Lang[] = ['en', 'id'];
const COMBOS = KITS.flatMap((kit) => LANGS.map((lang) => [kit, lang] as const));

/** A schema containing every field type, plus tricky characters. */
function kitchenSink(): FormSchema {
  const names: string[] = [];
  const fields = FIELD_TYPES.map((t) => {
    const f = createField(t.type, names);
    names.push(f.name);
    return f;
  });
  fields[0].label = 'Name with <html> & {braces} "quotes"';
  fields[0].placeholder = "It's {fine}";
  fields[0].pattern = '^\\d+$';
  fields[0].minLength = 2;
  fields[0].helpText = 'Some help';
  fields[3].min = 1;
  fields[3].max = 10;
  return { title: 'Kitchen Sink', submitLabel: 'Go', fields };
}

const schemas: [string, FormSchema][] = [
  ['kitchen sink', kitchenSink()],
  ['contact', TEMPLATES['Contact Form']()],
  ['registration', TEMPLATES.Registration()],
  ['empty', TEMPLATES.Empty()],
];

const parseJs = (code: string, plugins: ('jsx' | 'typescript' | 'decorators')[] = []) =>
  babelParse(code, { sourceType: 'module', plugins: plugins as never });

describe.each(schemas)('%s schema', (_n, schema) => {
  describe.each(COMBOS)('kit: %s, lang: %s', (kit, lang) => {
    it('React output parses as JSX', () => {
      const [main] = generate('react', schema, kit, lang);
      expect(() => parseJs(main.content, ['jsx'])).not.toThrow();
    });

    it('Vue SFC compiles', () => {
      const [file] = generate('vue', schema, kit, lang);
      const { descriptor, errors } = parseSfc(file.content);
      expect(errors).toEqual([]);
      const script = compileScript(descriptor, { id: 'x', inlineTemplate: true });
      expect(script.content).toBeTruthy();
      const tpl = compileTemplate({ source: descriptor.template!.content, filename: 'x.vue', id: 'x' });
      expect(tpl.errors).toEqual([]);
    });

    it('Svelte component compiles', () => {
      const [file] = generate('svelte', schema, kit, lang);
      expect(() => compileSvelte(file.content, { filename: 'Form.svelte' })).not.toThrow();
    });

    it('Angular TS parses', () => {
      const [ts, html] = generate('angular', schema, kit, lang);
      expect(() => parseJs(ts.content, ['typescript', 'decorators'])).not.toThrow();
      expect(html.content).toContain('[formGroup]="form"');
    });

    it('HTML inline script parses', () => {
      const [file] = generate('html', schema, kit, lang);
      const script = file.content.match(/<script>([\s\S]*?)<\/script>/)![1];
      expect(() => parseJs(script)).not.toThrow();
    });
  });

  it('JSON round-trips', () => {
    const [file] = generate('json', schema, 'plain');
    expect(JSON.parse(file.content)).toEqual(schema);
  });
});

describe('validator', () => {
  const schema = TEMPLATES.Registration();
  const validate = createValidator(schema);

  it('reports required and format errors', () => {
    const errors = validate({ username: 'a!', email: 'nope', password: '', age: '5', plan: '', interests: [], terms: false });
    expect(errors.username).toMatch(/at least 3/);
    expect(errors.email).toMatch(/valid email/);
    expect(errors.password).toMatch(/required/);
    expect(errors.age).toMatch(/at least 13/);
    expect(errors.plan).toMatch(/required/);
    expect(errors.terms).toMatch(/required/);
    expect(errors.interests).toBeUndefined();
  });

  it('accepts valid values', () => {
    expect(
      validate({ username: 'john_doe', email: 'j@x.io', password: 'secret123', age: '30', plan: 'pro', interests: ['devops'], terms: true }),
    ).toEqual({});
  });

  it('checks patterns', () => {
    expect(validate({ username: 'bad name', email: 'j@x.io', password: 'secret123', plan: 'pro', terms: true }).username).toMatch(
      /format/,
    );
  });
});

describe('localized messages', () => {
  const schema = TEMPLATES.Registration();
  const empty = { username: '', email: '', password: '', plan: '', interests: [], terms: false };

  it('preview validator speaks Indonesian', () => {
    const errors = createValidator(schema, 'id')({ ...empty, username: 'ab' });
    expect(errors.username).toBe('Username minimal 3 karakter.');
    expect(errors.email).toBe('Email wajib diisi.');
  });

  it('generated HTML script produces the same Indonesian messages', () => {
    const [file] = generate('html', schema, 'plain', 'id');
    expect(file.content).toContain('<html lang="id">');
    const script = file.content.match(/<script>([\s\S]*?)<\/script>/)![1];
    const logic = script.slice(0, script.indexOf("const form = document"));
    const validate = new Function(`${logic}\nreturn validate;`)();
    expect(validate({ ...empty, username: 'ab' })).toEqual(createValidator(schema, 'id')({ ...empty, username: 'ab' }));
  });

  it('Angular uses the localized MESSAGES table', () => {
    const [ts, html] = generate('angular', TEMPLATES['Contact Form'](), 'plain', 'id');
    expect(ts.content).toContain("required: '{label} wajib diisi.'");
    expect(html.content).toContain('Choose a topic'); // explicit placeholder kept
    const [, html2] = generate('angular', { ...TEMPLATES['Contact Form'](), fields: [{ ...TEMPLATES['Contact Form']().fields[3], placeholder: undefined }] }, 'plain', 'id');
    expect(html2.content).toContain('Pilih salah satu');
  });
});

describe('helpers', () => {
  it('toIdentifier', () => {
    expect(toIdentifier('First Name')).toBe('firstName');
    expect(toIdentifier('E-mail address!')).toBe('eMailAddress');
    expect(toIdentifier('123 go')).toBe('f123Go');
    expect(toIdentifier('')).toBe('field');
  });

  it('jsObj produces evaluable JS', () => {
    const value = { a: "it's", b: 'say "hi"', c: '^\\d+$', 'd-e': [1, true, null] };
    expect(new Function(`return ${jsObj(value)}`)()).toEqual(value);
  });
});
