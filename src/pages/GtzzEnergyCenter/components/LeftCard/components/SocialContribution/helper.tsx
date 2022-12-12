import icon_load_carbonem from '@/assets/loadimg/icon_load_carbonem.png';
import icon_load_powergen from '@/assets/loadimg/icon_load_powergen.png';
import icon_load_standardcoal from '@/assets/loadimg/icon_load_standardcoal.png';
import icon_load_treeplanting from '@/assets/loadimg/icon_load_treeplanting.png';

export const IMG_LIST = [
  {
    imgSrc: icon_load_carbonem,
    toolKey: 'carbonDioxideCers',
    unit: '吨',
    toolTitle: 'CO2减排量',
  },
  {
    imgSrc: icon_load_standardcoal,
    toolKey: 'saveStandardCoal',
    unit: '吨',
    toolTitle: '节约标准煤',
  },
  {
    imgSrc: icon_load_treeplanting,
    toolKey: 'treePlantingAmount',
    unit: '万m³',
    toolTitle: '等效植树量',
  },
  {
    imgSrc: icon_load_powergen,
    toolKey: 'deptPower',
    unit: '万kWh',
    toolTitle: '累计发电量',
  },
];

export const MAP_OBJ = {
  all: 'all',
  风电: 'fan',
  光伏: 'pv',
  储能: 'cn',
};
