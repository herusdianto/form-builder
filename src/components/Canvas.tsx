import { useState, type DragEvent } from 'react';
import type { Field, FormSchema } from '../types';
import type { Action } from '../state';
import { fieldLabels, useI18n } from '../i18n';
import { DND_NEW } from './Palette';

const DND_MOVE = 'application/x-form-builder-move';

interface Props {
  schema: FormSchema;
  selectedId: string | null;
  dispatch: (a: Action) => void;
}

export function Canvas({ schema, selectedId, dispatch }: Props) {
  const { t } = useI18n();
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  const isOurDrag = (e: DragEvent) =>
    e.dataTransfer.types.includes(DND_NEW) || e.dataTransfer.types.includes(DND_MOVE);

  const indexFromEvent = (e: DragEvent<HTMLElement>, index: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return e.clientY < rect.top + rect.height / 2 ? index : index + 1;
  };

  const handleDrop = (e: DragEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    setDropIndex(null);
    const newType = e.dataTransfer.getData(DND_NEW);
    const moveId = e.dataTransfer.getData(DND_MOVE);
    if (newType) {
      const fieldType = newType as Field['type'];
      dispatch({ type: 'add', fieldType, index, labels: fieldLabels(t, fieldType) });
    } else if (moveId) dispatch({ type: 'move', id: moveId, toIndex: index });
  };

  return (
    <div
      className="canvas"
      onDragOver={(e) => {
        if (!isOurDrag(e)) return;
        e.preventDefault();
        if (e.target === e.currentTarget) setDropIndex(schema.fields.length);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropIndex(null);
      }}
      onDrop={(e) => handleDrop(e, dropIndex ?? schema.fields.length)}
      onClick={(e) => e.target === e.currentTarget && dispatch({ type: 'select', id: null })}
    >
      <div className="canvas-head" onClick={() => dispatch({ type: 'select', id: null })}>
        <h2>{schema.title || t('canvas.untitled')}</h2>
        <span className="muted">{t('canvas.settingsHint')}</span>
      </div>

      {schema.fields.length === 0 && (
        <div className={'canvas-empty' + (dropIndex !== null ? ' is-over' : '')}>
          {t('canvas.empty')}
        </div>
      )}

      <div className="canvas-grid">
        {schema.fields.map((f, i) => (
          <div
            key={f.id}
            className={[
              'canvas-item',
              f.width === 'half' ? 'half' : 'full',
              selectedId === f.id && 'selected',
              dropIndex === i && 'drop-before',
              dropIndex === i + 1 && i === schema.fields.length - 1 && 'drop-after',
            ]
              .filter(Boolean)
              .join(' ')}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData(DND_MOVE, f.id);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => {
              if (!isOurDrag(e)) return;
              e.preventDefault();
              e.stopPropagation();
              setDropIndex(indexFromEvent(e, i));
            }}
            onDrop={(e) => handleDrop(e, indexFromEvent(e, i))}
            onClick={() => dispatch({ type: 'select', id: f.id })}
          >
            <div className="item-head">
              <span className="drag-handle" title={t('canvas.drag')}>⋮⋮</span>
              <strong>
                {f.label || <em className="muted">{t('canvas.noLabel')}</em>}
                {f.required && <span className="req"> *</span>}
              </strong>
              <span className="badge">{t(`type.${f.type}`)}</span>
              <code className="item-name">{f.name}</code>
              <div className="item-actions" onClick={(e) => e.stopPropagation()}>
                <button type="button" title={t('canvas.moveUp')} disabled={i === 0} onClick={() => dispatch({ type: 'move', id: f.id, toIndex: i - 1 })}>
                  ↑
                </button>
                <button
                  type="button"
                  title={t('canvas.moveDown')}
                  disabled={i === schema.fields.length - 1}
                  onClick={() => dispatch({ type: 'move', id: f.id, toIndex: i + 2 })}
                >
                  ↓
                </button>
                <button type="button" title={t('canvas.duplicate')} onClick={() => dispatch({ type: 'duplicate', id: f.id })}>
                  ⧉
                </button>
                <button type="button" title={t('canvas.delete')} className="danger" onClick={() => dispatch({ type: 'remove', id: f.id })}>
                  ✕
                </button>
              </div>
            </div>
            <FieldSketch field={f} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Lightweight, non-interactive visual of the control. */
function FieldSketch({ field: f }: { field: Field }) {
  const { t } = useI18n();
  switch (f.type) {
    case 'textarea':
      return <div className="sketch sketch-textarea">{f.placeholder}</div>;
    case 'select':
      return <div className="sketch sketch-select">{f.placeholder || t('canvas.selectOption')}</div>;
    case 'checkbox':
      return (
        <div className="sketch-options">
          <span>☐ {f.label}</span>
        </div>
      );
    case 'radio':
    case 'checkboxGroup':
      return (
        <div className="sketch-options">
          {(f.options ?? []).map((o, i) => (
            <span key={i}>
              {f.type === 'radio' ? '○' : '☐'} {o.label}
            </span>
          ))}
        </div>
      );
    case 'file':
      return <div className="sketch">{t('canvas.chooseFile')}</div>;
    default:
      return <div className="sketch">{f.placeholder}</div>;
  }
}
