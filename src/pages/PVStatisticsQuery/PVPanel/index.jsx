import React from 'react';
import styles from './index.less';
import { useTRState } from '#/utils/trHooks';

export default function PVPanel(props) {
  const [state, setState] = useTRState({});
  return <div className={styles.container} />;
}
