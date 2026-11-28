import { useEffect, useReducer, useRef, useState } from 'react';
import { Palette } from './components/Palette';
import { Canvas } from './components/Canvas';
import { Properties } from './components/Properties';
import { Preview } from './components/Preview';
import { CodeView } from './components/CodeView';
import { TEMPLATES } from './fields';
import { loadInitialState, parseSchema, persist, reducer } from './state';
import { LANGUAGES, type Lang, type MessageKey, fieldLabels, useI18n } from './i18n';
import { type ThemePref, useTheme } from './theme';
import { KITS } from './generators/kits';
import type { StyleKit } from './types';

const THEME_ICONS: Record<ThemePref, string> = { light: '☀', dark: '☾', system: '◐' };

type View = 'build' | 'preview' | 'code';

export default function App() {
  const { t, lang, setLang } = useI18n();
  const [theme, setTheme] = useTheme();
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);
  const [view, setView] = useState<View>('build');
  const [kit, setKit] = useState<StyleKit>(() => {
    try {
      const saved = localStorage.getItem('fb:kit');
      if (saved && saved in KITS) return saved as StyleKit;
    } catch {
      /* ignore */
    }
    return 'bootstrap';
  });
  useEffect(() => {
    try {
      localStorage.setItem('fb:kit', kit);
    } catch {
      /* ignore */
    }
  }, [kit]);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const { schema, selectedId } = state;
  const selected = schema.fields.find((f) => f.id === selectedId) ?? null;

  useEffect(() => persist(schema), [schema]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2500);
    return () => clearTimeout(t);
  }, [notice]);

  // Delete / Backspace removes the selected field (when not typing in an input).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (view !== 'build' || !selectedId || ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.key === 'Delete' || e.key === 'Backspace') dispatch({ type: 'remove', id: selectedId });
      if (e.key === 'Escape') dispatch({ type: 'select', id: null });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, view]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(schema, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'form-schema.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importJson = async (file: File) => {
    const parsed = parseSchema(await file.text());
    if (parsed) {
      dispatch({ type: 'load', schema: parsed });
      setNotice(t('top.imported', { title: parsed.title }));
    } else {
      setNotice(t('top.invalidFile'));
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">▤</span>
          <div>
            <h1>Form Builder</h1>
            <span className="muted">{t('app.subtitle')}</span>
          </div>
        </div>

        <nav className="view-switch">
          {(['build', 'preview', 'code'] as View[]).map((v) => (
            <button key={v} type="button" className={view === v ? 'active' : ''} onClick={() => setView(v)}>
              {t(`view.${v}`)}
            </button>
          ))}
        </nav>

        <div className="top-actions">
          <label className="css-select" title={t('top.cssFramework')}>
            <span>{t('top.cssFramework')}</span>
            <select value={kit} onChange={(e) => setKit(e.target.value as StyleKit)}>
              {(Object.keys(KITS) as StyleKit[]).map((k) => (
                <option key={k} value={k}>
                  {KITS[k].name}
                </option>
              ))}
            </select>
          </label>
          <select
            value=""
            onChange={(e) => {
              const tpl = TEMPLATES[e.target.value];
              if (tpl && (schema.fields.length === 0 || confirm(t('top.confirmReplace')))) {
                dispatch({ type: 'load', schema: tpl() });
                setView('build');
              }
            }}
          >
            <option value="">{t('top.templates')}</option>
            {Object.keys(TEMPLATES).map((k) => (
              <option key={k} value={k}>
                {t(`template.${k}` as MessageKey)}
              </option>
            ))}
          </select>
          <button type="button" className="btn-secondary" onClick={() => fileInput.current?.click()}>
            {t('top.import')}
          </button>
          <button type="button" className="btn-secondary" onClick={exportJson}>
            {t('top.export')}
          </button>
          <div className="switcher" role="group" aria-label="Theme">
            {(['light', 'dark', 'system'] as ThemePref[]).map((p) => (
              <button
                key={p}
                type="button"
                className={theme === p ? 'active' : ''}
                title={t(`theme.${p}`)}
                aria-label={t(`theme.${p}`)}
                aria-pressed={theme === p}
                onClick={() => setTheme(p)}
              >
                {THEME_ICONS[p]}
              </button>
            ))}
          </div>
          <div className="switcher" role="group" aria-label={t('lang.label')}>
            {(Object.keys(LANGUAGES) as Lang[]).map((l) => (
              <button key={l} type="button" className={lang === l ? 'active' : ''} aria-pressed={lang === l} onClick={() => setLang(l)}>
                {LANGUAGES[l]}
              </button>
            ))}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) importJson(file);
              e.target.value = '';
            }}
          />
        </div>
      </header>

      {view === 'build' && (
        <main className="workspace">
          <Palette onAdd={(type) => dispatch({ type: 'add', fieldType: type, labels: fieldLabels(t, type) })} />
          <Canvas schema={schema} selectedId={selectedId} dispatch={dispatch} />
          <Properties schema={schema} selected={selected} dispatch={dispatch} />
        </main>
      )}
      {view === 'preview' && (
        <main className="single">
          <Preview schema={schema} kit={kit} />
        </main>
      )}
      {view === 'code' && (
        <main className="single wide">
          <CodeView schema={schema} kit={kit} />
        </main>
      )}

      {notice && <div className="toast">{notice}</div>}
    </div>
  );
}
