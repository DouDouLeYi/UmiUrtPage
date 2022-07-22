import { Empty, Alert } from 'antd';
import styles from './index.less';

export default function Placeholder(props = {}) {
  const { errMsg = '', isShowTips = false } = props;
  return (
    <div className={styles.placeholder}>
      <Empty description={errMsg || '暂无数据'} />
      {!isShowTips ? (
        <Alert className={styles.alert} message="请添加查询条件" type="warning" showIcon />
      ) : null}
    </div>
  );
}
