import * as React from 'react';
import styles from './index.less';
import { Image } from 'antd';

interface IAppProps {
  style: object;
  handelType: object; // 状态配置
  statusKey: string; // 状态key
}

const Handle: React.FunctionComponent<IAppProps> = (props) => {
  const { style, statusKey = 'status', handelType } = props;
  console.log(handelType);

  return (
    <div className={styles.handlewrap} style={{ ...style }}>
      <Image
        src={handelType?.[props[statusKey] || 'null']?.img}
        preview={false}
        width={85}
        height={86}
      />
      <div className={styles.bottomtext}>{handelType?.[props[statusKey] || 'null']?.text}</div>
    </div>
  );
};

export default Handle;
