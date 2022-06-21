import { useState } from 'react';
import { Button } from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import styles from '../index.less';

export default function useHeader() {
  const [fold, setFold] = useState(false);
  const Header = (
    <header className={styles.header}>
      <div className={styles.title}>筛选器</div>
      <Button
        type="text"
        onClick={() => setFold(!fold)}
        icon={fold ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
      />
    </header>
  );

  return {
    fold,
    Header,
  };
}
