import moment from 'moment';
import styles from './index.less';
import { WEIGHT_ENUM } from '@/pages/helper';

let typeObj = {};

export function setTableColumnsType(obj = {}, type = '') {
  typeObj[type] = {
    ...(typeObj[type] || {}),
    [obj?.code]: { ...obj },
  };
}

export const TABLE_HEADER = [
  {
    dataIndex: 'check',
    title: '',
    fixed: 'left',
    width: 3,
  },
  {
    dataIndex: 'id',
    title: '序号',
    width: 5,
  },
  {
    dataIndex: 'deptName',
    title: '场站名称',
    width: 13,
  },
  {
    dataIndex: 'systemDesc',
    title: '系统',
    width: 5,
    render: (text) => {
      return <span>{text || ''}</span>;
    },
  },
  {
    dataIndex: 'alertClassify',
    title: '告警分类',
    width: 5,
    render: (text) => {
      return <span>{text || ''}</span>;
    },
  },
  {
    dataIndex: 'alertType',
    title: '告警等级',
    width: 5,
    render: (text) => {
      return (
        <span
          className={styles.alertType}
          style={{
            background: `${WEIGHT_ENUM[text]?.background}`,
            color: `${text !== WEIGHT_ENUM.SERIOUS.code ? WEIGHT_ENUM[text]?.color : '#FFFFFF'}`,
          }}
        >
          {typeObj?.alertType[text]?.name || ''}
        </span>
      );
    },
  },
  {
    dataIndex: 'assetName',
    title: '设备名称',
    width: 8,
  },
  {
    dataIndex: 'createTime',
    title: '发生时间',
    width: 11,
    render: (text) => {
      return <span>{moment(text || []).format('YYYY.MM.DD HH:mm:ss')}</span>;
    },
  },
  {
    dataIndex: 'description',
    title: '描述',
    width: 28,
  },
  {
    dataIndex: 'personName',
    title: '确认人',
    width: 6,
  },
  {
    dataIndex: 'updateTime',
    title: '确认时间',
    width: 11,
    render: (text) => {
      return <span>{text ? moment(text).format('YYYY.MM.DD HH:mm:ss') : ''}</span>;
    },
  },
];

export const SELECT_LIST_ENUM = {
  dept: {
    key: 'dept',
    type: 'select',
    defaultValue: 'whole',
    list: [
      {
        label: 'whole',
        value: '全部',
        code: '',
      },
    ],
  },
  success: {
    key: 'success',
    type: 'select',
    defaultValue: 'whole',
    list: [
      {
        label: 'whole',
        value: '全部',
        code: '',
      },
      {
        label: 'success',
        value: '已确认',
        code: '1',
      },
      {
        label: 'no',
        value: '未确认',
        code: '0',
      },
      {
        label: 'clear',
        value: '已清除',
        code: '2',
      },
    ],
  },
  time: {
    key: 'time',
    type: 'time',
    defaultBeginTime: null,
    defaultEndTime: null,
  },
};

export const menuCodeSelectModal = {
  StationMonitor: [SELECT_LIST_ENUM.success, SELECT_LIST_ENUM.time],
  CenterMonitor: Object.values(SELECT_LIST_ENUM),
};
export const menuCodeSelectDataModal = {
  StationMonitor: {
    success: {
      label: 'no',
      value: '未确认',
      code: '0',
    },
    alertType: 'SERIOUS',
  },
  CenterMonitor: {
    success: {
      label: 'no',
      value: '未确认',
      code: '0',
    },
    alertType: 'SERIOUS',
  },
};

export const BTN_OBJ_ENUM = {
  EDIT: {
    obj: {
      0: {
        text: '确认成功',
        background: '#30D485',
        tips: '',
        code: 0,
        sort: 1,
        typeCode: 1,
        num: 0,
      },
      1: {
        text: '确认失败',
        background: '#FA752B',
        tips: '（原因是已确认）',
        code: 1,
        sort: 2,
        typeCode: 0,
        num: 0,
      },
      2: {
        text: '确认失败',
        background: '#FA752B',
        tips: '（原因是已清除）',
        code: 2,
        sort: 3,
        typeCode: 0,
        num: 0,
      },
    },
    paramsType: 'EDIT',
  },
  DEL: {
    obj: {
      1: {
        text: '已清除',
        background: '#30D485',
        tips: '',
        code: 1,
        sort: 1,
        typeCode: 1,
        num: 0,
      },
      0: {
        text: '未清除',
        background: '#FA752B',
        tips: '（原因是未确认）',
        code: 0,
        sort: 2,
        typeCode: 0,
        num: 0,
      },
      2: {
        text: '未清除',
        background: '#FA752B',
        tips: '（原因是已清除）',
        code: 2,
        sort: 3,
        typeCode: 0,
        num: 0,
      },
    },
    paramsType: 'DEL',
  },
};
