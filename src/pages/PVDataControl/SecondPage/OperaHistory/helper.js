import styles from './index.less';
import { Tooltip } from 'antd';
import { MENUCODE_ENUM } from '@/pages/PVDataControl/helper';
import moment from 'moment';

const MENUCODE_LIST = {
  WindControl: ['deptName', 'assetName', 'type', 'userName', 'createTime', 'value', 'reason'],
  InverterControl: ['deptName', 'assetName', 'type', 'userName', 'createTime', 'reason'],
  BoosterStationControl: ['deptName', 'assetCode', 'type', 'userName', 'createTime', 'reason'],
};

export const getColumnsFun = (obj = {}) => {
  const { menuCode = '' } = obj;
  const list = [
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
      title: `调度编号`,
      dataIndex: 'assetCode',
      key: 'assetCode',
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
      dataIndex: 'userName',
      key: 'userName',
      // width: 180,
      width: '',
      className: styles.tableMinWidth,
      render: (text) => {
        return <span>{text || '-'}</span>;
      },
    },
    {
      title: '操作时间',
      dataIndex: 'createTime',
      key: 'createTime',
      // width: 230,
      width: '',
      className: styles.tableMinWidth,
      render: (time) => {
        return <span>{time ? moment(time).format('YYYY-MM-DD HH:mm:ss') : '-'}</span>;
      },
    },
    {
      title: '限功率值',
      dataIndex: 'value',
      key: 'value',
      // width: 230,
      width: '',
      className: styles.tableMinWidth,
      render: (text) => {
        return <span>{text || '-'}</span>;
      },
    },
    {
      title: '原因',
      dataIndex: 'reason',
      key: 'reason',
      width: 320,
      className: styles.tableMinWidth,
      render: (text) => {
        return (
          <Tooltip placement="top" title={text} color="#434343" overlayStyle={{ fontSize: '14px' }}>
            <div className={styles.ellipsis}>{text || '-'}</div>
          </Tooltip>
        );
      },
    },
  ];
  let Array = [];
  list?.forEach((m) => {
    if (MENUCODE_LIST[menuCode].includes(m.key)) {
      Array.push(m);
    }
  });
  return Array;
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
