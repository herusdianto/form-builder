import { useMemo, useState } from 'react';
import type { FormSchema, Framework, Lang, StyleKit } from '../types';
import { FRAMEWORKS, generate } from '../generators';
import { KITS } from '../generators/kits';
import { LANGUAGE_NAMES, useI18n } from '../i18n';

export function CodeView({ schema, kit }: { schema: FormSchema; kit: StyleKit }) {
  const { t, lang } = useI18n();
  const [framework, setFramework] = useState<Framework>(() => (localStorage.getItem('fb:framework') as Framework) || 'react');
  const [msgLang, setMsgLang] = useState<Lang>(() => (localStorage.getItem('fb:msgLang') as Lang) || lang);
  const [fileIndex, setFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const files = useMemo(() => generate(framework, schema, kit, msgLang), [framework, schema, kit, msgLang]);
  const file = files[Math.min(fileIndex, files.length - 1)];

  const choose = <T extends string>(key: string, setter: (v: T) => void) => (v: T) => {
    setter(v);
    setFileIndex(0);
    try {
      localStorage.setItem(key, v);
    } catch {
      /* ignore */
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(file.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const download = () => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = file.filename;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="code-view">
      <div className="code-toolbar">
        <div className="tabs">
          {FRAMEWORKS.map((fw) => (
            <button
              key={fw.id}
              type="button"
              className={'tab' + (framework === fw.id ? ' active' : '')}
              onClick={() => choose<Framework>('fb:framework', setFramework)(fw.id)}
            >
              {fw.label}
            </button>
          ))}
        </div>
        {framework !== 'json' && (
          <div className="code-options">
            <label className="kit-select" title={t('code.messagesHint')}>
              {t('code.messages')}
              <select value={msgLang} onChange={(e) => choose<Lang>('fb:msgLang', setMsgLang)(e.target.value as Lang)}>
                {(Object.keys(LANGUAGE_NAMES) as Lang[]).map((l) => (
                  <option key={l} value={l}>
                    {LANGUAGE_NAMES[l]}
                  </option>
                ))}
              </select>
            </label>
            <span className="kit-badge" title={t('top.cssFramework')}>
              CSS: <strong>{KITS[kit].name}</strong>
            </span>
          </div>
        )}
      </div>

      <div className="code-box">
        <div className="code-files">
          <div className="file-tabs">
            {files.map((f, i) => (
              <button key={f.filename} type="button" className={'file-tab' + (f === file ? ' active' : '')} onClick={() => setFileIndex(i)}>
                {f.filename}
              </button>
            ))}
          </div>
          <div className="code-actions">
            <button type="button" onClick={copy}>
              {copied ? t('code.copied') : t('code.copy')}
            </button>
            <button type="button" onClick={download}>
              {t('code.download')}
            </button>
          </div>
        </div>
        <pre className="code">
          <code>{file.content}</code>
        </pre>
      </div>
    </div>
  );
}
