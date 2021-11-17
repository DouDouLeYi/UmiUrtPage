import moment from 'moment';
export const TABLE_COLUMNS = [
  {
    dataIndex: 'id',
    title: '序号',
    width: 80,
  },
  {
    dataIndex: 'deptName',
    title: '场站名称',
    width: 150,
  },
  {
    dataIndex: 'systemType',
    title: '系统',
    width: 150,
    render: text => {
      return <span>{text}</span>;
    },
  },
  {
    dataIndex: 'alertClassify',
    title: '告警分类',
    width: 100,
    render: text => {
      return <span>{text || ''}</span>;
    },
  },
  {
    dataIndex: 'alertType',
    title: '告警等级',
    width: 100,
    render: text => {
      return <span>{text}</span>;
    },
  },
  {
    dataIndex: 'assetName',
    title: '设备名称',
    width: 100,
  },
  {
    dataIndex: 'createTime',
    title: '发生时间',
    width: 180,
    render: text => {
      return <span>{moment(text || []).format('YYYY.MM.DD HH:mm:ss')}</span>;
    },
  },
  {
    dataIndex: 'description',
    title: '描述',
    width: 300,
  },
  {
    dataIndex: 'personName',
    title: '确认人',
    width: 150,
  },
  {
    dataIndex: 'updateTime',
    title: '确认时间',
    width: 180,
    render: text => {
      return <span>{text ? moment(text).format('YYYY.MM.DD HH:mm:ss') : ''}</span>;
    },
  },
];
