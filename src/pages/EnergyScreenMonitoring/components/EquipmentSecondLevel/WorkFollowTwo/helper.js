import moment from 'moment';
import styles from './style.less';
import { WEIGHT_ENUM } from '@/pages/helper';

export const TABLE_COLUMNS = [
  {
    dataIndex: 'id',
    title: '序号',
    fixed: 'left',
    width: 80,
  },
  {
    dataIndex: 'deptName',
    title: '场站名称',
  },
  {
    dataIndex: 'systemType',
    title: '系统',
    render: (slide) => {
      return <span>{slide?.desc || ''}</span>;
    },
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
            background: `${WEIGHT_ENUM[slide?.code]?.background}`,
            color: `${
              slide?.code !== WEIGHT_ENUM.SERIOUS.code ? WEIGHT_ENUM[slide?.code]?.color : '#FFFFFF'
            }`,
          }}
        >
          {slide?.desc || ''}
        </span>
      );
    },
  },
  {
    dataIndex: 'assetName',
    title: '设备名称',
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
    dataIndex: 'description',
    title: '描述',
  },
  {
    dataIndex: 'personName',
    title: '确认人',
    width: 100,
  },
  {
    dataIndex: 'updateTime',
    title: '确认时间',
    width: 180,
    render: (text) => {
      return <span>{text ? moment(text).format('YYYY.MM.DD HH:mm:ss') : ''}</span>;
    },
  },
];
