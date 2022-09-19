import moment from 'moment';
import styles from './style.less';
import { WEIGHT_ENUM } from '@/pages/helper';

const eliminateStatus_desc = {
  notEliminated: '未消除',
  eliminate: '已消除',
  all: '全部',
};

export const TABLE_COLUMNS = [
  {
    dataIndex: 'id',
    title: '序号',
    fixed: 'left',
    width: 80,
  },
  {
    dataIndex: 'description',
    title: '描述',
  },
  {
    dataIndex: 'alertClassify',
    title: '告警分类',
    width: 80,
    render: (text) => {
      return <span>{text || ''}</span>;
    },
  },
  {
    dataIndex: 'alertType',
    title: '告警等级',
    width: 80,
    render: (slide) => {
      return (
        <span
          className={styles.alertType}
          style={{
            background: `${WEIGHT_ENUM[slide]?.background}`,
            color: `${slide !== WEIGHT_ENUM.SERIOUS.code ? WEIGHT_ENUM[slide]?.color : '#FFFFFF'}`,
          }}
        >
          {WEIGHT_ENUM?.[slide]?.val || ''}
        </span>
      );
    },
  },
  {
    dataIndex: 'createTime',
    title: '发生时间',
    width: 180,
    render: (text) => {
      return <span>{moment(text || []).format('YYYY.MM.DD HH:mm:ss')}</span>;
    },
  },
  {
    dataIndex: 'eliminateStatus',
    title: '状态',
    render: (text) => {
      return <span>{eliminateStatus_desc[text] ?? ''}</span>;
    },
  },
  {
    dataIndex: 'eliminateTime',
    title: '恢复时间',
    width: 180,
    render: (text) => {
      return <span>{text ? moment(text).format('YYYY.MM.DD HH:mm:ss') : ''}</span>;
    },
  },
  {
    dataIndex: 'createTime',
    title: '持续时长',
    width: 180,
    render: (text, { eliminateTime, eliminateStatus }) => {
      let m1 = moment(text);
      let m2 = moment();
      if (eliminateStatus === 'eliminate') {
        m1 = moment(text);
        m2 = moment(eliminateTime);
      }
      const days = m2.diff(m1, 'days');
      const hours = m2.diff(m1, 'hours');
      const minutes = m2.diff(m1, 'minutes');

      const str = ` ${days ? days + '天' : ''}${hours ? (hours % 24) + '小时' : ''}${
        minutes % 60
      }分钟`;
      return <span>{str ?? ''}</span>;
    },
  },
  // {
  //   dataIndex: 'deptName',
  //   title: '场站名称',
  // },
  // {
  //   dataIndex: 'systemType',
  //   title: '系统',
  //   render: (slide) => {
  //     return <span>{slide?.desc || ''}</span>;
  //   },
  // },

  // {
  //   dataIndex: 'assetName',
  //   title: '设备名称',
  // },

  // {
  //   dataIndex: 'personName',
  //   title: '确认人',
  //   width: 100,
  // },
  // {
  //   dataIndex: 'updateTime',
  //   title: '确认时间',
  //   width: 180,
  //   render: (text) => {
  //     return <span>{text ? moment(text).format('YYYY.MM.DD HH:mm:ss') : ''}</span>;
  //   },
  // },
];
