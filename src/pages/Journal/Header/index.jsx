import { Button } from 'antd';
import React from 'react';
import { PAGE_TYPE } from '../helper';
import styles from './index.less';
export default function Header({ pageType, setPageType }) {
  const changeType = (type) => {
    setPageType(type);
  };
  return (
    <div className={styles.header}>
      {pageType === PAGE_TYPE.EDIT ? (
        <Button onClick={() => changeType(PAGE_TYPE.PREVIEW)}>预览</Button>
      ) : (
        ''
      )}
      {pageType === PAGE_TYPE.PREVIEW ? (
        <Button onClick={() => changeType(PAGE_TYPE.EDIT)}>编辑</Button>
      ) : (
        ''
      )}
    </div>
  );
}
