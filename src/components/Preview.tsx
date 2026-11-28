import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormSchema, StyleKit } from '../types';
import { generateHtml } from '../generators/html';
import { KITS } from '../generators/kits';
import { useI18n } from '../i18n';

/**
 * Bridge injected into the preview document: reports successful submissions
 * (the generated code logs them) and the content height back to the builder.
 */
const BRIDGE = `<script>
(function () {
  var send = function (msg) { parent.postMessage(Object.assign({ __fb: true }, msg), '*'); };
  var log = console.log;
  console.log = function (label, values) {
    if (values && typeof values === 'object') {
      var plain = {};
      Object.keys(values).forEach(function (k) {
        var v = values[k];
        plain[k] = Array.isArray(v) ? v.map(function (x) { return x instanceof File ? x.name : x; }) : v;
      });
      send({ type: 'submit', values: plain });
    }
    return log.apply(console, arguments);
  };
  document.addEventListener('submit', function () { send({ type: 'reset' }); }, true);
  window.addEventListener('DOMContentLoaded', function () {
    // Measure the form itself: documentElement/body heights never drop below the iframe
    // height, and some frameworks (Foundation) force body { height: 100% }.
    var form = document.getElementById('app-form');
    var report = function () {
      var cs = getComputedStyle(document.body);
      var bottomSpace = (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.marginBottom) || 0);
      send({ type: 'height', height: form.getBoundingClientRect().bottom + window.scrollY + bottomSpace + 16 });
    };
    new ResizeObserver(report).observe(form);
    report();
  });
})();
</script>`;

/**
 * Live preview: renders the generated standalone HTML (with the selected CSS framework)
 * in a sandboxed iframe, so what you see is exactly what you export.
 */
export function Preview({ schema, kit }: { schema: FormSchema; kit: StyleKit }) {
  const { t, lang } = useI18n();
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(480);
  const [result, setResult] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const doc = useMemo(() => {
    const html = generateHtml(schema, kit, lang)[0].content;
    return html.replace('</head>', `${BRIDGE}\n</head>`);
  }, [schema, kit, lang]);

  useEffect(() => setResult(null), [doc, nonce]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || !e.data?.__fb) return;
      if (e.data.type === 'height') setHeight(Math.max(200, Math.ceil(e.data.height)));
      if (e.data.type === 'reset') setResult(null);
      if (e.data.type === 'submit') setResult(JSON.stringify(e.data.values, null, 2));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  if (!schema.fields.length) {
    return <div className="preview-empty">{t('preview.empty')}</div>;
  }

  return (
    <div className="preview-wrap">
      <div className="preview-bar">
        <span>
          <strong>{KITS[kit].name}</strong>
          {kit !== 'plain' && <span className="muted"> · {t('preview.cdnNote')}</span>}
        </span>
        <span className="preview-bar-actions">
          {KITS[kit].url && (
            <a href={KITS[kit].url} target="_blank" rel="noreferrer">
              {t('preview.docs')} ↗
            </a>
          )}
          <button type="button" className="btn-secondary small" onClick={() => setNonce((n) => n + 1)}>
            {t('preview.reset')}
          </button>
        </span>
      </div>
      <iframe
        key={nonce}
        ref={frame}
        title="Form preview"
        className="preview-frame"
        sandbox="allow-scripts allow-forms"
        srcDoc={doc}
        style={{ height }}
      />
      {result && (
        <div className="pv-result">
          <strong>{t('preview.valid')}</strong>
          <pre>{result}</pre>
        </div>
      )}
    </div>
  );
}
