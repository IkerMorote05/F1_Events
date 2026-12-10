const COUNTRY_PALETTE = {
  españa: ['#AA151B', '#F1BF00', '#AA151B'],
  italia: ['#009246', '#F1F2F1', '#CE2B37'],
  bahrein: ['#FFFFFF', '#CE1126', '#8A1538'],
  australia: ['#012169', '#FFFFFF', '#E4002B'],
  china: ['#DE2910', '#FFDE00', '#DE2910'],
  japon: ['#FFFFFF', '#BC002D', '#FFFFFF'],
  eeuu: ['#3C3B6E', '#FFFFFF', '#B22234'],
  canada: ['#FF0000', '#FFFFFF', '#FF0000'],
  monaco: ['#CE1126', '#FFFFFF', '#CE1126'],
  austria: ['#ED2939', '#FFFFFF', '#ED2939'],
  alemania: ['#0A0A0A', '#DD0000', '#FFCE00'],
  reino: ['#012169', '#FFFFFF', '#C8102E'],
  estados: ['#3C3B6E', '#FFFFFF', '#B22234']
};

const normalizeCountry = (country = '') =>
  String(country)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export const getCountryPalette = (country = '') => {
  const key = normalizeCountry(country);
  const exact = COUNTRY_PALETTE[key];
  if (exact) return exact;

  const partial = Object.entries(COUNTRY_PALETTE).find(([name]) => key.includes(name));
  return partial?.[1] || ['#4B5563', '#E10600', '#111827'];
};
