import icon_clean from '@/assets/loadimg/icon_clean.png';
import icon_power from '@/assets/loadimg/icon_power.png';

export const TOP_TOOL_LIST = [
  {
    name: '清洁能源发电量',
    unit: 'MWh',
    valueKey: 'currentPower',
    imgSrc: icon_clean,
  },
  {
    name: '外购电网电量',
    unit: '吨',
    valueKey: 'totalCapacity',
    imgSrc: icon_power,
  },
];

export const BOTTOM_TOOL_LIST = [
  {
    name: '园区用电量',
    unit: 'MWh',
    valueKey: 'totalCapacity',
  },
  {
    name: '清洁能源消纳电量',
    unit: 'MWh',
    valueKey: 'totalRealTimePower',
  },
];
