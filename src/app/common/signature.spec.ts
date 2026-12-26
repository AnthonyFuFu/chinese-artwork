import { DEFAULT_GRID } from '../services/account.service';
import { joinSignature, signatureLengths, splitSignature } from './signature';

describe('signature', () => {
  const two = { ...DEFAULT_GRID, signature: true, signatureLines: 2 as const };

  it('should break the line where the writer chose', () => {
    expect(joinSignature([' 丙午桂月 ', '某/某書'])).toBe('丙午桂月/某某書');
    expect(splitSignature('丙午桂月/某某書')).toEqual(['丙午桂月', '某某書']);
    expect(joinSignature(['丙午', ' '])).toBe('丙午');
    expect(splitSignature(joinSignature(['', '某某']))).toEqual(['', '某某']);
  });

  it('should count the characters of each line', () => {
    expect(signatureLengths('丙午，桂月/某書', two)).toEqual([4, 2]);
    expect(signatureLengths('丙午桂月', two)).toEqual([4, 0]);
    expect(signatureLengths('丙午桂月/某書', { ...two, signatureLines: 1 })).toEqual([6]);
    expect(signatureLengths('丙午', DEFAULT_GRID)).toEqual([]);
  });
});
