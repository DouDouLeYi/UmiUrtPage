import React, { useContext, useMemo, useState } from 'react';
import { ConfigContext } from '@/layouts/SugarLayout';
import styles from './index.less';

// interface IAppProps {}

const hw = {
  width: 200,
  height: 50,
};

const SingleItem = (props) => {
  const { propsStyle, width, height, text, status, style } = props;
  const config = useContext(ConfigContext);
  //   const [force, setForce] = useState(0);
  //

  //   //   config.rightForceUpdate = () => {
  //   //     setForce((v) => v + 1);
  //   //   };
  //   hw = hw;
  //   useMemo(() => {
  //     config.rightForceUpdate = () => {
  //       setForce((v) => v + 1);
  //     };
  //
  //   }, [config]);

  return (
    <div
      className={styles.listwrap}
      style={{
        height: height || hw.height,
        width: width || hw.width,
        border: '1px solid gray',
        ...propsStyle,
        ...style,
      }}
    >
      <span
        style={{
          marginRight: '10px',
        }}
      >
        图片状态{status}
      </span>
      <span>{text}</span>
    </div>
  );
};

export default SingleItem;
