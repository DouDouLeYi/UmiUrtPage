import styles from './index.less';
import { Empty } from 'antd';
import workEmpty from '@/assets/img/control/workEmpty.png';

/**
 *
 * @param isPadding //是否有padding
 * @param isCenter //是否有居中
 * @returns
 */
export default function ({
  isBorder = false,
  icon = workEmpty,
  description = '您没有相关权限，请联系管理员',
  isDack = false,
  height = 150,
  isPadding = true,
  isCenter = false,
}) {
  return (
    <div
      className={`
      ${styles.emptybox} 
      ${isBorder ? styles.border : null} 
      ${isDack ? styles.dark : null} 
      ${isCenter ? styles.centerStyle : null} 
      ${isPadding ? styles.paddingStyle : null}`}
    >
      <Empty
        imageStyle={{ height: !isNaN(height) ? `${height}px` : height }}
        image={icon}
        description={description}
      />
    </div>
  );
}
