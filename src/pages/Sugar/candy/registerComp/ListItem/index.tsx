import React, { useContext, useMemo, useState } from 'react';
import { ConfigContext } from '@/layouts/SugarLayout';
import styles from './index.less';

// interface IAppProps {}

const hw = {
  width: 100,
  height: 50,
};

const ListItem = (props) => {
  const { propsStyle, width, height, style } = props;
  const config = useContext(ConfigContext);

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
        paddingBottom: '10px',
        borderBottom: '1px solid gray',
        ...propsStyle,
        ...style,
      }}
    >
      <span>la</span>
      <span>116.29A</span>
    </div>
  );
};

export default ListItem;
