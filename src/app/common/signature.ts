import { splitHan } from '../services/character.service';
import { GridSettings } from './models/item';
import { hasSignature } from './paper';

/** 落款的文字只有一串（網址的 ?sign=），以斜線分成第一行與第二行 */
const BREAK = '/';

/** 沒有斜線時全部是第一行 */
export function splitSignature(text: string): [string, string] {
  const [first, ...rest] = text.split(BREAK);
  return [first, rest.join('')];
}

export function joinSignature(lines: string[]): string {
  const [first, second = ''] = lines.map((line) => line.replaceAll(BREAK, '').trim());
  return second ? first + BREAK + second : first;
}

/** 落款每一行的字數；沒有開啟落款時為空陣列 */
export function signatureLengths(text: string, settings: GridSettings): number[] {
  if (!hasSignature(settings)) return [];
  const lines = settings.signatureLines === 2 ? splitSignature(text) : [text];
  return lines.map((line) => splitHan(line).length);
}
