export type Lang = 'ru' | 'ky';
export type Dict = Record<string, string>;
/** Ключ перевода: русская фраза. {n} подставляется после перевода. */
export function translate(dict: Dict, text: string, vars?: Record<string, string | number>) {
  const out = dict[text] ?? text;
  return vars ? out.replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? m)) : out;
}
export type T = (text: string, vars?: Record<string, string | number>) => string;
