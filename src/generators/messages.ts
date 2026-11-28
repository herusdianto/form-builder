import type { Lang } from '../types';

/** Validation message templates. Placeholders: {label}, {n}. */
export interface ValidationMessages {
  required: string;
  minLength: string;
  maxLength: string;
  email: string;
  url: string;
  number: string;
  min: string;
  max: string;
  pattern: string;
  invalid: string;
}

export interface GeneratorMessages {
  validation: ValidationMessages;
  selectPlaceholder: string;
  submitted: string;
  todo: string;
}

export const MESSAGES: Record<Lang, GeneratorMessages> = {
  en: {
    validation: {
      required: '{label} is required.',
      minLength: '{label} must be at least {n} characters.',
      maxLength: '{label} must be at most {n} characters.',
      email: '{label} must be a valid email address.',
      url: '{label} must be a valid URL.',
      number: '{label} must be a number.',
      min: '{label} must be at least {n}.',
      max: '{label} must be at most {n}.',
      pattern: '{label} format is invalid.',
      invalid: '{label} is invalid.',
    },
    selectPlaceholder: 'Select an option',
    submitted: 'Form submitted:',
    todo: 'TODO: send the data to your API',
  },
  id: {
    validation: {
      required: '{label} wajib diisi.',
      minLength: '{label} minimal {n} karakter.',
      maxLength: '{label} maksimal {n} karakter.',
      email: '{label} harus berupa alamat email yang valid.',
      url: '{label} harus berupa URL yang valid.',
      number: '{label} harus berupa angka.',
      min: '{label} minimal {n}.',
      max: '{label} maksimal {n}.',
      pattern: 'Format {label} tidak valid.',
      invalid: '{label} tidak valid.',
    },
    selectPlaceholder: 'Pilih salah satu',
    submitted: 'Form terkirim:',
    todo: 'TODO: kirim data ke API kamu',
  },
};
