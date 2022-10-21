import { CheckCircleOutlined } from '#/utils/antdIcons.js';
import { dragEventResolve } from '@/pages/Journal/helper';
import React from 'react';
import styles from './index.less';

const leftRegisterComponent = [
  {
    type: 'powerSurvey',
    name: '整体发电概况',
  },
  {
    type: 'powerHistory',
    name: '整体发电历史',
  },
];
function LeftRegisterComp({ item, add }) {
  return (
    <div draggable={true} {...dragEventResolve(item, add)} className={styles.leftConfigItem}>
      {item.name}
      <CheckCircleOutlined style={{ color: '#749CF4', fontSize: '15px' }} />
    </div>
  );
}
export default function LeftConfig({ add }) {
  return (
    <div className={styles.leftConfig}>
      {leftRegisterComponent.map((item) => {
        return <LeftRegisterComp key={item.type} item={item} add={add} />;
      })}
    </div>
  );
}
