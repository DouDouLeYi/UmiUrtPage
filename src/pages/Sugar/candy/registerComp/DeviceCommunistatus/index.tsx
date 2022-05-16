import { Image } from 'antd';
import React from 'react';
import styles from './index.less';
import DeviceStatus_Green from '@/assets/img/Sugar/DeviceStatus_Green.png';
import DeviceStatus_Red from '@/assets/img/Sugar/DeviceStatus_Red.png';

interface IAppProps {
  style: object; // 固定样式
  title: string; // 标题
  handelType: object; // 状态配置
  statusKey: string; // 状态key
}

const imageStyle = {
  height: '20px',
  width: '30px',
};

const DeviceCommunistatus: React.FunctionComponent<IAppProps> = (props) => {
  const { style, handelType, statusKey = 'status' } = props;
  return (
    <div
      className={styles.contentwrap}
      style={{
        ...style,
      }}
    >
      <Image {...imageStyle} src={handelType[props[statusKey] || 'null']} preview={false} />
    </div>
  );
};

export default DeviceCommunistatus;
