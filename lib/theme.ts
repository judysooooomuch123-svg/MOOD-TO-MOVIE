export const darkTokens = {
  bg: '#080808',
  bgCard: 'rgba(255,255,255,0.03)',
  text: '#F0EDE8',
  textMuted: '#585858',
  textDim: '#3A3A3A',
  border: 'rgba(255,255,255,0.10)',
  borderSubtle: 'rgba(255,255,255,0.06)',
  rule: 'rgba(255,255,255,0.07)',
  dot: '#A0A0A0',
};

export const lightTokens = {
  bg: '#F0EAE0',
  bgCard: 'rgba(0,0,0,0.04)',
  text: '#1A1714',
  textMuted: '#8C8278',
  textDim: '#B8AFA8',
  border: 'rgba(0,0,0,0.12)',
  borderSubtle: 'rgba(0,0,0,0.07)',
  rule: 'rgba(0,0,0,0.08)',
  dot: '#888078',
};

export type Theme = typeof darkTokens;

export function getTheme(isDark: boolean): Theme {
  return isDark ? darkTokens : lightTokens;
}
