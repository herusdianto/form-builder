import type { Field, FieldType, FormSchema } from './types';
import { type FieldLabels, TEMPLATES, createField, uid, uniqueName } from './fields';

export interface BuilderState {
  schema: FormSchema;
  selectedId: string | null;
}

export type Action =
  | { type: 'add'; fieldType: FieldType; index?: number; labels?: FieldLabels }
  | { type: 'move'; id: string; toIndex: number }
  | { type: 'update'; id: string; patch: Partial<Field> }
  | { type: 'remove'; id: string }
  | { type: 'duplicate'; id: string }
  | { type: 'select'; id: string | null }
  | { type: 'meta'; patch: Partial<Pick<FormSchema, 'title' | 'submitLabel'>> }
  | { type: 'load'; schema: FormSchema };

export function reducer(state: BuilderState, action: Action): BuilderState {
  const { schema } = state;
  const fields = schema.fields;
  const withFields = (next: Field[], selectedId = state.selectedId): BuilderState => ({
    schema: { ...schema, fields: next },
    selectedId,
  });

  switch (action.type) {
    case 'add': {
      const field = createField(
        action.fieldType,
        fields.map((f) => f.name),
        action.labels,
      );
      const next = [...fields];
      next.splice(action.index ?? next.length, 0, field);
      return withFields(next, field.id);
    }
    case 'move': {
      const from = fields.findIndex((f) => f.id === action.id);
      if (from < 0) return state;
      const next = [...fields];
      const [item] = next.splice(from, 1);
      // Dropping below its own position: account for the removed slot.
      const to = Math.max(0, Math.min(next.length, action.toIndex > from ? action.toIndex - 1 : action.toIndex));
      next.splice(to, 0, item);
      return withFields(next);
    }
    case 'update':
      return withFields(fields.map((f) => (f.id === action.id ? { ...f, ...action.patch } : f)));
    case 'remove':
      return withFields(
        fields.filter((f) => f.id !== action.id),
        state.selectedId === action.id ? null : state.selectedId,
      );
    case 'duplicate': {
      const index = fields.findIndex((f) => f.id === action.id);
      if (index < 0) return state;
      const src = fields[index];
      const copy: Field = {
        ...structuredClone(src),
        id: uid(),
        name: uniqueName(src.name, fields.map((f) => f.name)),
        label: `${src.label} (copy)`,
      };
      const next = [...fields];
      next.splice(index + 1, 0, copy);
      return withFields(next, copy.id);
    }
    case 'select':
      return { ...state, selectedId: action.id };
    case 'meta':
      return { ...state, schema: { ...schema, ...action.patch } };
    case 'load':
      return { schema: action.schema, selectedId: null };
  }
}

const STORAGE_KEY = 'form-builder:schema';

export function loadInitialState(): BuilderState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = parseSchema(raw);
      if (parsed) return { schema: parsed, selectedId: null };
    }
  } catch {
    /* ignore */
  }
  return { schema: TEMPLATES['Contact Form'](), selectedId: null };
}

export function persist(schema: FormSchema) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(schema));
  } catch {
    /* ignore */
  }
}

/** Parses and lightly validates an imported schema. Returns null when invalid. */
export function parseSchema(raw: string): FormSchema | null {
  try {
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.fields)) return null;
    return {
      title: String(data.title ?? 'Untitled Form'),
      submitLabel: String(data.submitLabel ?? 'Submit'),
      fields: data.fields
        .filter((f: Partial<Field>) => f && typeof f.type === 'string' && typeof f.name === 'string')
        .map((f: Partial<Field>) => ({ required: false, width: 'full', label: f.name, ...f, id: f.id || uid() }) as Field),
    };
  } catch {
    return null;
  }
}
