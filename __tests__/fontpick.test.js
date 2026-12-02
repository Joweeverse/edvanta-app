import { pickFont } from '../src/utils/fontPick';
import { FONT, colors, bannerColor } from '../src/theme';

test('bobot teks dipetakan ke keluarga huruf dan fontWeight dinormalkan', () => {
  expect(pickFont({})).toEqual({ fontFamily: FONT.regular, fontWeight: 'normal' });
  expect(pickFont({ fontWeight: '600' }).fontFamily).toBe(FONT.semibold);
  expect(pickFont({ fontWeight: '700' }).fontFamily).toBe(FONT.bold);
  expect(pickFont({ fontWeight: 'bold' }).fontFamily).toBe(FONT.bold);
  expect(pickFont({ fontWeight: '800' }).fontFamily).toBe(FONT.extrabold);
  expect(pickFont(undefined).fontFamily).toBe(FONT.regular);
});

test('keluarga huruf milik kita dipertahankan, milik lain (ikon) tidak ditimpa', () => {
  expect(pickFont({ fontFamily: FONT.bold, fontWeight: '700' })).toEqual({ fontFamily: FONT.bold, fontWeight: 'normal' });
  expect(pickFont({ fontFamily: 'ionicons' })).toBeNull();
});

test('palet biru dan warna banner konsisten', () => {
  expect(colors.primary).toBe('#2563EB');
  expect(bannerColor('Web')).toMatch(/^#[0-9A-F]{6}$/);
});
