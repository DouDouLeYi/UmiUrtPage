import { Image } from 'antd';
import React from 'react';
import styles from './index.less';
import DeviceStatus_Green from '@/assets/img/Sugar/DeviceStatus_Green.png';
import DeviceStatus_Red from '@/assets/img/Sugar/DeviceStatus_Red.png';

interface IAppProps {
  style: object; // 固定样式
  title: string; // 标题
}

const imageStyle = {
  height: '20px',
  width: '30px',
};

const DeviceCommunistatus: React.FunctionComponent<IAppProps> = (props) => {
  const { style, title } = props;
  return (
    <div
      className={styles.contentwrap}
      style={{
        ...style,
      }}
    >
      <Image
        {...imageStyle}
        src={DeviceStatus_Green}
        preview={false}
        style={{ marginRight: '21px' }}
      />
      <Image {...imageStyle} src={DeviceStatus_Red} preview={false} />
    </div>
  );
};

export default DeviceCommunistatus;
