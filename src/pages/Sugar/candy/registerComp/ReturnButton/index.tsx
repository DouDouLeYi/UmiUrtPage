import React from 'react';
import { LeftOutlined } from '@ant-design/icons';
import { config } from '@/pages/Sugar/helper';
import styles from './index.less';
import SvgText from '../SvgText';

interface returnButtonType {
  dataSource: string;
  style: any;
}

const ReturnButton: React.FC<returnButtonType> = ({ dataSource = '一次性接线图', style }) => {
  return (
    <div onClick={(e) => config.onChangeTopologyData()} className={styles.btn} style={style}>
      <LeftOutlined style={{ marginRight: '5px' }} />
      <SvgText text={dataSource} />
    </div>
  );
};

export default ReturnButton;
