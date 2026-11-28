import type { Field, FieldOption, FieldType, FormSchema } from '../types';
import type { Action } from '../state';
import { useI18n } from '../i18n';
import { FIELD_TYPES, hasOptions, supportsLength, supportsPattern, supportsPlaceholder, toIdentifier } from '../fields';

interface Props {
  schema: FormSchema;
  selected: Field | null;
  dispatch: (a: Action) => void;
}

const numOrUndef = (v: string) => (v === '' || Number.isNaN(Number(v)) ? undefined : Number(v));

export function Properties({ schema, selected, dispatch }: Props) {
  const { t } = useI18n();
  if (!selected) {
    return (
      <aside className="panel props">
        <h3 className="panel-title">{t('props.formSettings')}</h3>
        <label className="prop">
          <span>{t('props.formTitle')}</span>
          <input value={schema.title} onChange={(e) => dispatch({ type: 'meta', patch: { title: e.target.value } })} />
        </label>
        <label className="prop">
          <span>{t('props.submitLabel')}</span>
          <input
            value={schema.submitLabel}
            onChange={(e) => dispatch({ type: 'meta', patch: { submitLabel: e.target.value } })}
          />
        </label>
        <p className="panel-hint">{t('props.selectHint')}</p>
        <div className="stats">
          <div>
            <strong>{schema.fields.length}</strong>
            <span>{t('props.fields')}</span>
          </div>
          <div>
            <strong>{schema.fields.filter((f) => f.required).length}</strong>
            <span>{t('props.required')}</span>
          </div>
        </div>
      </aside>
    );
  }

  const f = selected;
  const update = (patch: Partial<Field>) => dispatch({ type: 'update', id: f.id, patch });
  const duplicateName = schema.fields.some((o) => o.id !== f.id && o.name === f.name);

  const changeType = (type: FieldType) => {
    const patch: Partial<Field> = { type, defaultValue: undefined };
    if (hasOptions(type) && !f.options?.length) {
      patch.options = [1, 2].map((n) => ({ label: t('props.optionDefault', { n }), value: `option${n}` }));
    }
    if (type === 'textarea' && !f.rows) patch.rows = 4;
    update(patch);
  };

  const setOptions = (options: FieldOption[]) => update({ options });

  return (
    <aside className="panel props">
      <div className="props-head">
        <h3 className="panel-title">{t('props.fieldProps')}</h3>
        <button type="button" className="link" onClick={() => dispatch({ type: 'select', id: null })}>
          {t('props.backToForm')}
        </button>
      </div>

      <label className="prop">
        <span>{t('props.type')}</span>
        <select value={f.type} onChange={(e) => changeType(e.target.value as FieldType)}>
          {FIELD_TYPES.map((ft) => (
            <option key={ft.type} value={ft.type}>
              {t(`type.${ft.type}`)}
            </option>
          ))}
        </select>
      </label>

      <label className="prop">
        <span>{t('props.label')}</span>
        <input value={f.label} onChange={(e) => update({ label: e.target.value })} />
      </label>

      <label className="prop">
        <span>
          {t('props.name')} <small className="muted">{t('props.nameHint')}</small>
        </span>
        <div className="input-with-btn">
          <input
            value={f.name}
            className={duplicateName ? 'invalid' : ''}
            onChange={(e) => update({ name: e.target.value.replace(/\W/g, '') })}
            onBlur={() => {
              if (!f.name) update({ name: toIdentifier(f.label) });
              else if (/^\d/.test(f.name)) update({ name: '_' + f.name });
            }}
          />
          <button type="button" title={t('props.nameFromLabel')} onClick={() => update({ name: toIdentifier(f.label) })}>
            ↻
          </button>
        </div>
        {duplicateName && <small className="error-text">{t('props.duplicateName')}</small>}
      </label>

      {supportsPlaceholder(f.type) && (
        <label className="prop">
          <span>{t('props.placeholder')}</span>
          <input value={f.placeholder ?? ''} onChange={(e) => update({ placeholder: e.target.value || undefined })} />
        </label>
      )}

      <label className="prop">
        <span>{t('props.helpText')}</span>
        <input value={f.helpText ?? ''} onChange={(e) => update({ helpText: e.target.value || undefined })} />
      </label>

      <DefaultValueInput field={f} update={update} />

      <div className="prop-row">
        <label className="check">
          <input type="checkbox" checked={f.required} onChange={(e) => update({ required: e.target.checked })} />
          {t('props.isRequired')}
        </label>
        <div className="segmented">
          {(['full', 'half'] as const).map((w) => (
            <button key={w} type="button" className={f.width === w ? 'active' : ''} onClick={() => update({ width: w })}>
              {w === 'full' ? t('props.fullWidth') : t('props.halfWidth')}
            </button>
          ))}
        </div>
      </div>

      {f.type === 'textarea' && (
        <label className="prop">
          <span>{t('props.rows')}</span>
          <input type="number" min={1} value={f.rows ?? 4} onChange={(e) => update({ rows: numOrUndef(e.target.value) })} />
        </label>
      )}

      {(supportsLength(f.type) || f.type === 'number' || supportsPattern(f.type)) && (
        <fieldset className="prop-group">
          <legend>{t('props.validation')}</legend>
          {supportsLength(f.type) && (
            <div className="two-col">
              <label className="prop">
                <span>{t('props.minLength')}</span>
                <input type="number" min={0} value={f.minLength ?? ''} onChange={(e) => update({ minLength: numOrUndef(e.target.value) })} />
              </label>
              <label className="prop">
                <span>{t('props.maxLength')}</span>
                <input type="number" min={0} value={f.maxLength ?? ''} onChange={(e) => update({ maxLength: numOrUndef(e.target.value) })} />
              </label>
            </div>
          )}
          {f.type === 'number' && (
            <div className="two-col">
              <label className="prop">
                <span>{t('props.minValue')}</span>
                <input type="number" value={f.min ?? ''} onChange={(e) => update({ min: numOrUndef(e.target.value) })} />
              </label>
              <label className="prop">
                <span>{t('props.maxValue')}</span>
                <input type="number" value={f.max ?? ''} onChange={(e) => update({ max: numOrUndef(e.target.value) })} />
              </label>
            </div>
          )}
          {supportsPattern(f.type) && (
            <label className="prop">
              <span>{t('props.pattern')}</span>
              <input
                value={f.pattern ?? ''}
                placeholder="^[A-Z0-9]+$"
                className={isBadRegex(f.pattern) ? 'invalid' : ''}
                onChange={(e) => update({ pattern: e.target.value || undefined })}
              />
              {isBadRegex(f.pattern) && <small className="error-text">{t('props.badRegex')}</small>}
            </label>
          )}
        </fieldset>
      )}

      {hasOptions(f.type) && (
        <fieldset className="prop-group">
          <legend>{t('props.options')}</legend>
          <div className="options-head">
            <span>{t('props.optionLabel')}</span>
            <span>{t('props.optionValue')}</span>
          </div>
          {(f.options ?? []).map((o, i, all) => (
            <div key={i} className="option-row">
              <input
                value={o.label}
                onChange={(e) => {
                  const label = e.target.value;
                  // Keep value in sync while it still mirrors the label.
                  const autoValue = o.value === toIdentifier(o.label) || o.value === '';
                  setOptions(all.map((x, j) => (j === i ? { label, value: autoValue ? toIdentifier(label) : x.value } : x)));
                }}
              />
              <input value={o.value} onChange={(e) => setOptions(all.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
              <button
                type="button"
                title={t('canvas.moveUp')}
                disabled={i === 0}
                onClick={() => {
                  const next = [...all];
                  [next[i - 1], next[i]] = [next[i], next[i - 1]];
                  setOptions(next);
                }}
              >
                ↑
              </button>
              <button type="button" title={t('props.remove')} className="danger" onClick={() => setOptions(all.filter((_, j) => j !== i))}>
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn-secondary small"
            onClick={() => {
              const n = (f.options?.length ?? 0) + 1;
              setOptions([...(f.options ?? []), { label: t('props.optionDefault', { n }), value: `option${n}` }]);
            }}
          >
            {t('props.addOption')}
          </button>
        </fieldset>
      )}

      <button type="button" className="btn-danger" onClick={() => dispatch({ type: 'remove', id: f.id })}>
        {t('props.deleteField')}
      </button>
    </aside>
  );
}

function isBadRegex(pattern?: string) {
  if (!pattern) return false;
  try {
    new RegExp(pattern);
    return false;
  } catch {
    return true;
  }
}

function DefaultValueInput({ field: f, update }: { field: Field; update: (p: Partial<Field>) => void }) {
  const { t } = useI18n();
  if (f.type === 'file' || f.type === 'password') return null;

  if (f.type === 'checkbox') {
    return (
      <label className="check prop">
        <input
          type="checkbox"
          checked={f.defaultValue === 'true'}
          onChange={(e) => update({ defaultValue: e.target.checked ? 'true' : undefined })}
        />
        {t('props.checkedDefault')}
      </label>
    );
  }

  if (f.type === 'select' || f.type === 'radio') {
    return (
      <label className="prop">
        <span>{t('props.defaultValue')}</span>
        <select value={f.defaultValue ?? ''} onChange={(e) => update({ defaultValue: e.target.value || undefined })}>
          <option value="">{t('props.none')}</option>
          {(f.options ?? []).map((o, i) => (
            <option key={i} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (f.type === 'checkboxGroup') {
    const selected = (f.defaultValue ?? '').split(',').filter(Boolean);
    return (
      <div className="prop">
        <span>{t('props.checkedDefault')}</span>
        <div className="chip-list">
          {(f.options ?? []).map((o, i) => {
            const on = selected.includes(o.value);
            return (
              <button
                key={i}
                type="button"
                className={'chip' + (on ? ' active' : '')}
                onClick={() => {
                  const next = on ? selected.filter((v) => v !== o.value) : [...selected, o.value];
                  update({ defaultValue: next.length ? next.join(',') : undefined });
                }}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <label className="prop">
      <span>{t('props.defaultValue')}</span>
      <input
        type={f.type === 'number' || f.type === 'date' ? f.type : 'text'}
        value={f.defaultValue ?? ''}
        onChange={(e) => update({ defaultValue: e.target.value || undefined })}
      />
    </label>
  );
}
