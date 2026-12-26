import { AliasGroup } from './models/item';
import { findAliases } from './month-alias';

const groups: AliasGroup[] = [
  { period: '一月', title: '一月', names: [{ name: '孟春', note: null }, { name: '元月', note: null }] },
  { period: '七月', title: '七月初七', names: [{ name: '乞巧', note: '女子向織女祈求技巧' }, { name: '七夕', note: null }] },
];
const found = (text: string) => findAliases(groups, text).map(({ title, names }) => `${title}:${names.map(({ name }) => name).join()}`);

describe('findAliases', () => {
  it('should search names, notes and the time they refer to', () => {
    expect(found('春')).toEqual(['一月:孟春']);
    expect(found('織女')).toEqual(['七月初七:乞巧']);
    expect(found('七月初七')).toEqual(['七月初七:乞巧,七夕']);
    expect(found(' 一月  元 ')).toEqual(['一月:元月']);
    expect(found('雪')).toEqual([]);
  });
});
