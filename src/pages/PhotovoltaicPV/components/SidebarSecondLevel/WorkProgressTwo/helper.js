import styles from './style.less';

export const pagination = {
  size: 'small',
  showTotal: false,
  showQuickJumper: true,
  showSizeChanger: true,
};

export const STATUS_ENUM = {
  0: { textColor: '#30D485', backColor: 'rgba(0, 209, 109, 0.2)', text: '已提报' },
  1: { textColor: '#FFFFFF', backColor: '#DB0D00', text: '未提报' },
  2: { textColor: '#FA752B', backColor: 'rgba(250, 117, 43, 0.1)', text: '处理中' },
};

export const columns = [
  {
    title: '序号',
    dataIndex: 'xh',
    key: 'xh',
    width: '8%',
  },
  {
    title: '场站名称',
    dataIndex: 'czmc',
    key: 'czmc',
    width: '20%',
  },
  {
    title: '设备名称',
    dataIndex: 'sbmc',
    key: 'sbmc',
    width: '8%',
  },
  {
    title: '工作类型',
    dataIndex: 'gzlx',
    key: 'gzlx',
    width: '8%',
  },
  {
    title: '类型',
    dataIndex: 'lx',
    key: 'lx',
    width: '8%',
  },
  {
    title: '工作内容',
    dataIndex: 'gzlr',
    key: 'gzlr',
    width: '8%',
  },
  {
    title: '状态',
    dataIndex: 'zt',
    key: 'zt',
    width: '8%',
    render: (text, record) => (
      <div style={{ backgroundColor: STATUS_ENUM[text]?.backColor }} className={styles.statusStyle}>
        <span style={{ color: STATUS_ENUM[text]?.textColor }}>{STATUS_ENUM[record.zt]?.text}</span>
      </div>
    ),
  },
  {
    title: '创建时间',
    dataIndex: 'cjsj',
    key: 'cjsj',
    width: '11%',
  },
  {
    title: '停机时间',
    dataIndex: 'tjsj',
    key: 'tjsj',
    width: '11%',
  },
  {
    title: '恢复时间',
    dataIndex: 'hfsj',
    key: 'hfsj',
    width: '10%',
  },
];
