import styles from './index.less';
import { MENUCODE_ENUM } from '@/pages/PVDataControl/helper';

export const getColumnsFun = (obj = {}) => {
  const { menuCode = '' } = obj;
  return [
    {
      title: '场站名称',
      dataIndex: 'deptName',
      key: 'deptName',
      // width: 120,
      width: '',
      className: styles.tableMinWidth,
      render: (text) => {
        return <span>{text || '-'}</span>;
      },
    },
    {
      title: `${MENUCODE_ENUM[menuCode] || ''}名称`,
      dataIndex: 'assetName',
      key: 'assetName',
      // width: 120,
      width: '',
      className: styles.tableMinWidth,
      render: (text) => {
        return <span>{text || '-'}</span>;
      },
    },
    {
      title: '操作类型',
      dataIndex: 'type',
      key: 'type',
      // width: 120,
      width: '',
      className: styles.tableMinWidth,
      render: (text) => {
        return <span>{text || '-'}</span>;
      },
    },
    {
      title: '操作人',
      dataIndex: 'p',
      key: 'p',
      // width: 180,
      width: '',
      className: styles.tableMinWidth,
      render: (text) => {
        return <span>{text || '-'}</span>;
      },
    },
    {
      title: '操作时间',
      dataIndex: 'time',
      key: 'time',
      // width: 230,
      width: '',
      className: styles.tableMinWidth,
      render: (text) => {
        return <span>{text || '-'}</span>;
      },
    },
    {
      title: '限功率值',
      dataIndex: 'xgl',
      key: 'xgl',
      // width: 230,
      width: '',
      className: styles.tableMinWidth,
      render: (text) => {
        return <span>{text || '-'}</span>;
      },
    },
    {
      title: '原因',
      dataIndex: 'desc',
      key: 'desc',
      // width: 230,
      width: '',
      className: styles.tableMinWidth,
      render: (text) => {
        return <span>{text || '-'}</span>;
      },
    },
  ];
};

export const TIME_ENUM = [
  {
    desc: '近一小时',
    val: '1',
    type: 'hours',
    code: '1hours',
  },
  {
    desc: '近三小时',
    val: '3',
    type: 'hours',
    code: '3hours',
  },
  {
    desc: '一天',
    val: '1',
    type: 'day',
    code: '1day',
  },
  {
    desc: '三天',
    val: '3',
    type: 'day',
    code: '3day',
  },
];
