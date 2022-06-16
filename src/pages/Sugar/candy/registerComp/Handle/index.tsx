import * as React from 'react';
import styles from './index.less';
import { Image } from 'antd';
import SvgText from '../SvgText';

interface IAppProps {
  style: object;
  handelType: object; // 状态配置
  statusKey: string; // 状态key
  defaultValue: string;
}

const Handle: React.FunctionComponent<IAppProps> = (props) => {
  const { style, statusKey = 'status', handelType, defaultValue } = props;
  const currentData = props[statusKey] ?? handelType?.[defaultValue];
  return (
    <div className={styles.handle_wrap} style={{ ...style }}>
      <div className={styles.img_box}>
        <Image src={currentData?.img} preview={false} />
      </div>
      <SvgText text={currentData?.text} tAnchor={'middle'} />
    </div>
  );
};

export default Handle;
