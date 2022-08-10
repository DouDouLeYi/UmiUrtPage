const CODE_ENUM = {
  assetName: '设备名称',
  windSpeed: '风速',
  P: '功率',
};

const columnsModal = {
  WindControl: ['assetName', 'windSpeed'],
  InverterControl: ['windSpeed', 'P'],
};

export const getColumnsFun = (code = '') => {
  let columns = [];
  columnsModal[code]?.forEach((o) => {
    columns.push({
      dataIndex: o,
      key: o,
      title: CODE_ENUM[o] || '',
    });
  });
  return columns;
};
