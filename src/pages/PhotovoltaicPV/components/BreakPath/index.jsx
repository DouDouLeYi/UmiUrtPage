import React from 'react';
import styles from './style.less';

export default function BreakPath({ styleCom = {}, text = '' }) {
  const { scene = '', state = '' } = styleCom;
  const STATUS_ENUM = {
    list: {
      hui: 'hui',
      success: 'success',
      listFault: 'listFault',
    },
    xb: {
      lvBorder: 'lvBorder',
      faultY: 'faultY',
      fault: 'fault',
      djStyle: 'djStyle',
    },
  };
  return <div className={styles[STATUS_ENUM[scene][state]]}>{text}</div>;
}
