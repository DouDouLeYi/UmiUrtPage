import { MENUCODE_ENUM } from '@/pages/PVDataControl/helper';
const CODE_ENUM = {
  assetName: '名称',
  wind_speed: '风速(m/s)',
  P: '实际功率(KW)',
  description: '实际状态',
};

const columnsModal = {
  WindControl: ['assetName', 'wind_speed', 'P', 'description'],
  InverterControl: ['assetName', 'P', 'description'],
};

export const getColumnsFun = (code = '') => {
  let columns = [
    {
      dataIndex: 'check',
      key: 'check',
      width: 34,
    },
  ];
  columnsModal[code]?.forEach((o) => {
    columns.push({
      dataIndex: o,
      key: o,
      title: o === 'assetName' ? `${MENUCODE_ENUM[code]}${CODE_ENUM[o] || ''}` : CODE_ENUM[o] || '',
    });
  });
  return columns;
};
