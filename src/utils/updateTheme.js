const updateTheme = (dark) => {
  // ssr
  if (typeof window === 'undefined') {
    return;
  }
  const dom = document.body.parentElement;
  dom?.setAttribute('data-type-color', dark ? 'dark' : 'light');
};
export default updateTheme;

const DARK_ARRAY = [
  'Journal',
  'BiomassPower',
  'GreenCertifiCenter',
  'GtzzEnergyCenter',
  'L7GaodeMap',
];
export const onChangeTheme = (path = '') => {
  updateTheme(isThemeDark(path));
};

export const isThemeDark = (path = '') => {
  if (path.includes('powerDistributionConfig')) return false;
  return DARK_ARRAY.filter((n) => path.indexOf(`${n}`) > -1).length > 0;
};
