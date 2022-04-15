import React, { useContext, useMemo, useState } from 'react';
import { ConfigContext } from '@/layouts/SugarLayout';
import styles from './index.less';

const ListItem = (props) => {
  const { propsStyle, style } = props;

  return (
    <div
      className={styles.listwrap}
      style={{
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
