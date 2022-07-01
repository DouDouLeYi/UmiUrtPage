import { Empty, Alert } from 'antd';
import styles from './index.less';

export default function Placeholder() {
  return (
    <div className={styles.placeholder}>
      <Empty />
      <Alert className={styles.alert} message="请添加查询条件" type="warning" showIcon />
    </div>
  );
}
