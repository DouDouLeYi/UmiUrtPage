import { Empty, Alert } from 'antd';
import styles from './index.less';
import { ImageRes } from '@/assets/img/control';

export default function Placeholder(props = {}) {
  const { errMsg = '', isShowTips = false } = props;
  return (
    <div className={styles.placeholder}>
      <Empty image={ImageRes.work_empty} description={errMsg || '暂无数据'} />
      {!isShowTips ? (
        <Alert className={styles.alert} message="请添加查询条件" type="warning" showIcon />
      ) : null}
    </div>
  );
}
