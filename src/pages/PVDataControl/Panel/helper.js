import styles from './index.less';

const CODE_ENUM = {
  assetName: '设备名称',
  windSpeed: '风速',
  P: '功率',
};

export const getColumnsFun = (obj = {}) => {
  let columns = [];
  Object.keys(obj)?.forEach((o) => {
    columns.push({
      dataIndex: o,
      key: o,
      title: CODE_ENUM[o] || '',
      className: styles.tableMinWidth,
      render: (text) => {
        return <span>{text || '-'}</span>;
      },
    });
  });
  return columns;
};
