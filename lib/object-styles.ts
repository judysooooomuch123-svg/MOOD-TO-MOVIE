function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const GRADIENT_PAIRS: [string, string, string][] = [
  ['#080808', '#181818', '#888888'],
  ['#050f0a', '#0e2518', '#5A9A70'],
  ['#060c10', '#101e28', '#6080A0'],
  ['#120a04', '#2c1808', '#B08050'],
  ['#1a0e06', '#3a1e08', '#C4824A'],
  ['#0c0c0c', '#1c1c20', '#A09070'],
  ['#0c0418', '#1e0840', '#8A60C0'],
  ['#100808', '#201410', '#A07060'],
  ['#0e0c06', '#201c0c', '#B0A070'],
  ['#0c0e10', '#18202a', '#8090A0'],
  ['#060c14', '#0e1e30', '#60A0C0'],
  ['#0a0804', '#1c1408', '#988060'],
  ['#020e08', '#042818', '#40A070'],
  ['#0a0806', '#1e1410', '#A08868'],
  ['#0c0a04', '#201c08', '#C0A840'],
  ['#04080f', '#0b1525', '#4A7AB0'],
  ['#020c14', '#063040', '#3A9EB0'],
  ['#0e0802', '#281c04', '#C0A040'],
  ['#04111e', '#0c2840', '#5A9EC4'],
  ['#100608', '#281015', '#C46070'],
];

export function getObjectStyle(name: string) {
  const i = hash(name.toLowerCase()) % GRADIENT_PAIRS.length;
  const [a, b, accent] = GRADIENT_PAIRS[i];
  return {
    name,
    gradient: `linear-gradient(145deg, ${a}, ${b})`,
    accent,
  };
}

/** Card title typography — fits long object names inside the card. */
export function getObjectCardLabelTypography(name: string): {
  fontSize: string;
  lineHeight: number;
} {
  const len = name.length;
  if (len > 22) return { fontSize: '15px', lineHeight: 1.4 };
  if (len > 16) return { fontSize: '16px', lineHeight: 1.38 };
  if (len > 12) return { fontSize: '17px', lineHeight: 1.36 };
  if (len > 8) return { fontSize: '19px', lineHeight: 1.34 };
  return { fontSize: '21px', lineHeight: 1.32 };
}
