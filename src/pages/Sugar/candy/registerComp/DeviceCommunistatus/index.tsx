import { Image } from 'antd';
import React from 'react';
import styles from './index.less';

interface IAppProps {
  style: object; // 固定样式
  title: string; // 标题
  handelType: object; // 状态配置
  statusKey: string; // 状态key
  defaultValue: string; // 状态key
}

const imageStyle = {
  height: '20px',
  width: '30px',
};

const DeviceCommunistatus: React.FunctionComponent<IAppProps> = (props) => {
  const { style, handelType, statusKey = 'status', defaultValue } = props;
  const currentData = props[statusKey] ?? handelType?.[defaultValue];
  return (
    <div
      className={styles.contentwrap}
      style={{
        ...style,
      }}
    >
      <Image {...imageStyle} src={currentData} preview={false} />
    </div>
  );
};

export default DeviceCommunistatus;
