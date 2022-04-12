import React, { useContext, useMemo, useState } from 'react';
import { ConfigContext } from '@/layouts/SugarLayout';
import styles from './index.less';

interface IAppProps {}

const hw = {
  width: 200,
  height: 50,
};

const SingleItem = (props) => {
  const { propsStyle, width, height } = props;
  const config = useContext(ConfigContext);
  console.log(config);

  //   const [force, setForce] = useState(0);
  //   console.log('执行了');

  //   //   config.rightForceUpdate = () => {
  //   //     setForce((v) => v + 1);
  //   //   };
  //   hw = hw;
  //   useMemo(() => {
  //     config.rightForceUpdate = () => {
  //       setForce((v) => v + 1);
  //     };
  //     console.log('执行了');
  //   }, [config]);

  return (
    <div
      className={styles.listwrap}
      style={{
        height: height || hw.height,
        width: width || hw.width,
        border: '1px solid gray',
        ...propsStyle,
      }}
    >
      <span
        style={{
          marginRight: '10px',
        }}
      >
        图片
      </span>
      <span>装置检修</span>
    </div>
  );
};

export default SingleItem;
