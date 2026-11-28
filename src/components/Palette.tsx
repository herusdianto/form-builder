import { FIELD_TYPES } from '../fields';
import { useI18n } from '../i18n';
import type { FieldType } from '../types';

export const DND_NEW = 'application/x-form-builder-new';

export function Palette({ onAdd }: { onAdd: (type: FieldType) => void }) {
  const { t } = useI18n();
  return (
    <aside className="panel palette">
      <h3 className="panel-title">{t('palette.title')}</h3>
      <p className="panel-hint">{t('palette.hint')}</p>
      <div className="palette-list">
        {FIELD_TYPES.map((ft) => (
          <button
            key={ft.type}
            type="button"
            className="palette-item"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData(DND_NEW, ft.type);
              e.dataTransfer.effectAllowed = 'copy';
            }}
            onClick={() => onAdd(ft.type)}
          >
            <span className="palette-icon">{ft.icon}</span>
            {t(`type.${ft.type}`)}
          </button>
        ))}
      </div>
    </aside>
  );
}
