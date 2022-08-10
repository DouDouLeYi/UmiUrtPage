const CODE_ENUM = {
  assetName: '设备名称',
  windSpeed: '风速',
  P: '功率',
};

const columnsModal = {
  WindControl: ['assetName', 'windSpeed', 'P'],
  InverterControl: ['windSpeed', 'P'],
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
      title: CODE_ENUM[o] || '',
    });
  });
  return columns;
};
