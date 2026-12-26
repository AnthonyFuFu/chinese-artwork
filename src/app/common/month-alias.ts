import { AliasGroup } from './models/item';

/** 查雅稱時視「台」「臺」為同一個字 */
const normalize = (text: string) => text.toLowerCase().replaceAll('台', '臺');

/**
 * 符合每一個關鍵字（以空白分隔）的雅稱，沒有符合的組別不列出。
 * 關鍵字都出現在所指的時間時（例如「七月初七」），整組都算符合。
 */
export function findAliases(groups: AliasGroup[], text: string): AliasGroup[] {
  const terms = normalize(text).split(/\s+/).filter(Boolean);
  const matches = (...parts: (string | null)[]) => {
    const content = normalize(parts.filter(Boolean).join(' '));
    return terms.every((term) => content.includes(term));
  };
  return groups
    .map((group) => ({ ...group, names: group.names.filter(({ name, note }) => matches(group.title, name, note)) }))
    .filter(({ names }) => names.length > 0);
}
