import { FONT } from '../theme';

const OURS = new Set(Object.values(FONT));
const BY_WEIGHT = {
  normal: FONT.regular, '100': FONT.regular, '200': FONT.regular, '300': FONT.regular, '400': FONT.regular,
  '500': FONT.medium, '600': FONT.semibold, '700': FONT.bold, bold: FONT.bold, '800': FONT.extrabold, '900': FONT.extrabold,
};

// Menentukan gaya huruf dari gaya yang sudah diratakan.
// Mengembalikan null bila fontFamily lain sudah dipilih (mis. ikon Ionicons), supaya tidak ditimpa.
export function pickFont(flat) {
  const style = flat || {};
  const fam = style.fontFamily;
  if (fam && !OURS.has(fam)) return null;
  const family = fam || BY_WEIGHT[String(style.fontWeight || 'normal')] || FONT.regular;
  return { fontFamily: family, fontWeight: 'normal' };
}
