import React from 'react';
import { LeftOutlined } from '@ant-design/icons';
import { config } from '@/layouts/SugarLayout';
import styles from './index.less';

interface returnButtonType {
  dataSource: string;
  style: any;
}

const ReturnButton: React.FC<returnButtonType> = ({ dataSource = '一次性接线图', style }) => {
  return (
    <div onClick={(e) => config.onChangeTopologyData()} className={styles.btn} style={style}>
      <LeftOutlined style={{ marginRight: '5px' }} />
      {dataSource}
    </div>
  );
};

export default ReturnButton;
