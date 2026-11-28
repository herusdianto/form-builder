import type { FieldLabels } from './fields';
import type { FieldType, Lang } from './types';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const en = {
  'app.subtitle': 'HTML · React · Vue · Angular · Svelte',
  'view.build': 'Build',
  'view.preview': 'Preview',
  'view.code': 'Code',
  'top.templates': 'Templates…',
  'top.import': 'Import',
  'top.export': 'Export',
  'top.cssFramework': 'CSS framework',
  'top.confirmReplace': 'Replace the current form with this template?',
  'top.imported': 'Imported "{title}"',
  'top.invalidFile': 'Invalid schema file',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'theme.system': 'System',
  'lang.label': 'Language',
  'top.github': 'View source on GitHub',

  'template.Contact Form': 'Contact Form',
  'template.Registration': 'Registration',
  'template.Empty': 'Empty',

  'type.text': 'Text',
  'type.email': 'Email',
  'type.password': 'Password',
  'type.number': 'Number',
  'type.tel': 'Phone',
  'type.url': 'URL',
  'type.date': 'Date',
  'type.textarea': 'Textarea',
  'type.select': 'Select',
  'type.radio': 'Radio Group',
  'type.checkbox': 'Checkbox',
  'type.checkboxGroup': 'Checkbox Group',
  'type.file': 'File Upload',

  'palette.title': 'Fields',
  'palette.hint': 'Click or drag onto the canvas',

  'canvas.untitled': 'Untitled Form',
  'canvas.settingsHint': 'Click here for form settings',
  'canvas.empty': 'Drag fields here or click a field type on the left to get started.',
  'canvas.noLabel': 'No label',
  'canvas.drag': 'Drag to reorder',
  'canvas.moveUp': 'Move up',
  'canvas.moveDown': 'Move down',
  'canvas.duplicate': 'Duplicate',
  'canvas.delete': 'Delete',
  'canvas.selectOption': 'Select an option',
  'canvas.chooseFile': 'Choose file…',

  'props.formSettings': 'Form Settings',
  'props.formTitle': 'Form title',
  'props.submitLabel': 'Submit button label',
  'props.selectHint': 'Select a field on the canvas to edit its properties.',
  'props.fields': 'fields',
  'props.required': 'required',
  'props.fieldProps': 'Field Properties',
  'props.backToForm': 'Form settings',
  'props.type': 'Type',
  'props.label': 'Label',
  'props.name': 'Name',
  'props.nameHint': '(variable / key)',
  'props.nameFromLabel': 'Generate from label',
  'props.duplicateName': 'Another field already uses this name.',
  'props.placeholder': 'Placeholder',
  'props.helpText': 'Help text',
  'props.defaultValue': 'Default value',
  'props.none': '— none —',
  'props.checkedDefault': 'Checked by default',
  'props.isRequired': 'Required',
  'props.fullWidth': 'Full width',
  'props.halfWidth': 'Half width',
  'props.rows': 'Rows',
  'props.validation': 'Validation',
  'props.minLength': 'Min length',
  'props.maxLength': 'Max length',
  'props.minValue': 'Min value',
  'props.maxValue': 'Max value',
  'props.pattern': 'Pattern (RegExp)',
  'props.badRegex': 'Invalid regular expression.',
  'props.options': 'Options',
  'props.optionLabel': 'Label',
  'props.optionValue': 'Value',
  'props.optionDefault': 'Option {n}',
  'props.addOption': '+ Add option',
  'props.remove': 'Remove',
  'props.deleteField': 'Delete field',

  'preview.empty': 'Add some fields to preview the form.',
  'preview.reset': 'Reset',
  'preview.valid': '✓ Valid! Submitted values:',
  'preview.cdnNote': 'loaded from CDN, exactly as exported',
  'preview.docs': 'Docs',

  'code.messages': 'Messages',
  'code.messagesHint': 'Language of validation messages in the generated code',
  'code.copy': 'Copy',
  'code.copied': '✓ Copied',
  'code.download': 'Download',
};

export type MessageKey = keyof typeof en;
type Dict = Record<MessageKey, string>;

const id: Dict = {
  'app.subtitle': 'HTML · React · Vue · Angular · Svelte',
  'view.build': 'Susun',
  'view.preview': 'Pratinjau',
  'view.code': 'Kode',
  'top.templates': 'Template…',
  'top.import': 'Impor',
  'top.export': 'Ekspor',
  'top.cssFramework': 'Framework CSS',
  'top.confirmReplace': 'Ganti form saat ini dengan template ini?',
  'top.imported': '"{title}" berhasil diimpor',
  'top.invalidFile': 'File skema tidak valid',
  'theme.light': 'Terang',
  'theme.dark': 'Gelap',
  'theme.system': 'Sistem',
  'lang.label': 'Bahasa',
  'top.github': 'Lihat kode di GitHub',

  'template.Contact Form': 'Form Kontak',
  'template.Registration': 'Pendaftaran',
  'template.Empty': 'Kosong',

  'type.text': 'Teks',
  'type.email': 'Email',
  'type.password': 'Kata Sandi',
  'type.number': 'Angka',
  'type.tel': 'Telepon',
  'type.url': 'URL',
  'type.date': 'Tanggal',
  'type.textarea': 'Teks Panjang',
  'type.select': 'Dropdown',
  'type.radio': 'Pilihan Radio',
  'type.checkbox': 'Kotak Centang',
  'type.checkboxGroup': 'Grup Kotak Centang',
  'type.file': 'Unggah File',

  'palette.title': 'Field',
  'palette.hint': 'Klik atau seret ke kanvas',

  'canvas.untitled': 'Form Tanpa Judul',
  'canvas.settingsHint': 'Klik di sini untuk pengaturan form',
  'canvas.empty': 'Seret field ke sini atau klik tipe field di sebelah kiri untuk memulai.',
  'canvas.noLabel': 'Tanpa label',
  'canvas.drag': 'Seret untuk mengurutkan',
  'canvas.moveUp': 'Naikkan',
  'canvas.moveDown': 'Turunkan',
  'canvas.duplicate': 'Duplikat',
  'canvas.delete': 'Hapus',
  'canvas.selectOption': 'Pilih salah satu',
  'canvas.chooseFile': 'Pilih file…',

  'props.formSettings': 'Pengaturan Form',
  'props.formTitle': 'Judul form',
  'props.submitLabel': 'Label tombol kirim',
  'props.selectHint': 'Pilih field di kanvas untuk mengubah propertinya.',
  'props.fields': 'field',
  'props.required': 'wajib',
  'props.fieldProps': 'Properti Field',
  'props.backToForm': 'Pengaturan form',
  'props.type': 'Tipe',
  'props.label': 'Label',
  'props.name': 'Nama',
  'props.nameHint': '(variabel / key)',
  'props.nameFromLabel': 'Buat dari label',
  'props.duplicateName': 'Nama ini sudah dipakai field lain.',
  'props.placeholder': 'Placeholder',
  'props.helpText': 'Teks bantuan',
  'props.defaultValue': 'Nilai default',
  'props.none': '— tidak ada —',
  'props.checkedDefault': 'Tercentang secara default',
  'props.isRequired': 'Wajib diisi',
  'props.fullWidth': 'Lebar penuh',
  'props.halfWidth': 'Setengah',
  'props.rows': 'Jumlah baris',
  'props.validation': 'Validasi',
  'props.minLength': 'Panjang min',
  'props.maxLength': 'Panjang maks',
  'props.minValue': 'Nilai min',
  'props.maxValue': 'Nilai maks',
  'props.pattern': 'Pola (RegExp)',
  'props.badRegex': 'Regular expression tidak valid.',
  'props.options': 'Opsi',
  'props.optionLabel': 'Label',
  'props.optionValue': 'Nilai',
  'props.optionDefault': 'Opsi {n}',
  'props.addOption': '+ Tambah opsi',
  'props.remove': 'Hapus',
  'props.deleteField': 'Hapus field',

  'preview.empty': 'Tambahkan field untuk melihat pratinjau form.',
  'preview.reset': 'Reset',
  'preview.valid': '✓ Valid! Nilai yang dikirim:',
  'preview.cdnNote': 'dimuat dari CDN, persis seperti hasil export',
  'preview.docs': 'Dokumentasi',

  'code.messages': 'Pesan',
  'code.messagesHint': 'Bahasa pesan validasi di kode yang dihasilkan',
  'code.copy': 'Salin',
  'code.copied': '✓ Tersalin',
  'code.download': 'Unduh',
};

export type { Lang };
export const LANGUAGES: Record<Lang, string> = { en: 'EN', id: 'ID' };
export const LANGUAGE_NAMES: Record<Lang, string> = { en: 'English', id: 'Bahasa Indonesia' };
const DICTS: Record<Lang, Dict> = { en, id };

export type Translate = (key: MessageKey, params?: Record<string, string | number>) => string;

interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Translate;
}

const Ctx = createContext<I18n | null>(null);
const KEY = 'fb:lang';

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && saved in DICTS) return saved as Lang;
  } catch {
    /* ignore */
  }
  return navigator.language?.toLowerCase().startsWith('id') ? 'id' : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const t = useCallback<Translate>(
    (key, params) => {
      let s = DICTS[lang][key] ?? en[key] ?? key;
      if (params) for (const [k, v] of Object.entries(params)) s = s.replace(`{${k}}`, String(v));
      return s;
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Localized default label / option labels for a newly added field. */
export const fieldLabels = (t: Translate, type: FieldType): FieldLabels => ({
  label: t(`type.${type}`),
  option: (n) => t('props.optionDefault', { n }),
});

export function useI18n(): I18n {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
