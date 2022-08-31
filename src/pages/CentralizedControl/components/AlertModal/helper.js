import moment from 'moment';
import styles from './index.less';
import { WEIGHT_ENUM } from '@/pages/helper';
import { Image } from 'antd';
let typeObj = {};

export const topTabType = {
  device: 'device',
  security: 'securityAlertPopup',
};

export const levelColor = {
  level_one: {
    background: '#F21821',
    color: '#fff',
  },
  level_two: {
    background: '#44372F',
    color: '#FA752B',
  },
};

export const typeKey = {
  [topTabType.security]: 'data',
};

export const topTabTypeDesc = {
  [topTabType.device]: '设备告警',
  [topTabType.security]: '安全告警',
};

export const chooseLine1 = {
  [topTabType.security]: '告警类型',
};
export const chooseLine2 = {
  [topTabType.security]: '告警等级',
};

export const pageListHeader = {
  [topTabType.security]: {
    check: 'all',
    id: '序号',
    farmNumDesc: '场站名称',
    warningTypeDesc: '告警类型',
    thumbnail: '图片查看',
    warningLevelDesc: '告警等级',
    discoveryTime: '发现时间',
    location: '位置',
    stateDesc: '告警状态',
    eliminationTime: '消除时间',
    eliminationName: '消除人',
  },
};

export function setTableColumnsType(obj = {}, type = '') {
  typeObj[type] = {
    ...(typeObj[type] || {}),
    [obj?.code]: { ...obj },
  };
}

export const pageListColumn = {
  [topTabType.security]: [
    {
      dataIndex: 'check',
      title: '',
      fixed: 'left',
      width: 40,
    },
    {
      dataIndex: 'id',
      title: '序号',
      width: 100,
    },
    {
      dataIndex: 'farmNumDesc',
      title: '场站名称',
      width: 200,
    },
    {
      dataIndex: 'warningTypeDesc',
      title: '告警类型',
      width: 150,
    },
    {
      dataIndex: 'thumbnail',
      title: '图片查看',
      width: 70,
      render: (text) => {
        if (!text) {
          return <span>-</span>;
        }
        return (
          <Image
            width={20}
            style={{ cursor: 'pointer' }}
            src={require('@/pages/CentralizedControl/assets/imgLook.png')}
            preview={{
              src: 'data:image/png;base64,' + text,
              mask: <div />,
              maskClassName: styles.listEnlargeImageMask,
            }}
          />
        );
      },
    },
    {
      dataIndex: 'warningLevel',
      title: '告警等级',
      width: 130,
      render: (text) => {
        const cur = WEIGHT_ENUM[text] || {};
        return (
          <span
            style={{ background: cur.background, color: cur.backgroundText || cur.color }}
            className={styles.controlWarningLevelStyle}
          >
            {cur.val}
          </span>
        );
      },
    },
    {
      dataIndex: 'discoveryTime',
      title: '发生时间',
      width: 200,
      render: (text) => {
        return <span>{text ? moment(text).format('YYYY.MM.DD HH:mm:ss') : ''}</span>;
      },
    },
    {
      dataIndex: 'location',
      title: '位置',
      width: 200,
    },
    {
      dataIndex: 'stateDesc',
      title: '告警状态',
      showWidth: 100,
    },
    {
      dataIndex: 'eliminationTime',
      title: '消除时间',
      width: 200,
      render: (text) => {
        return <span>{text ? moment(text).format('YYYY.MM.DD HH:mm:ss') : ''}</span>;
      },
    },
    {
      dataIndex: 'eliminationName',
      title: '消除人',
      width: 120,
    },
  ],
};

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
