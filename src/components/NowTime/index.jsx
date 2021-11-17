import React, { useEffect } from 'react';
import { useReactive, useInterval } from 'ahooks';
import moment from 'moment';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { iconUrl } from '@/pages/helper';
import styles from './style.less';
const MyIcon = createFromIconfontCN({ scriptUrl: iconUrl });

export default function NowTime() {
  const state = useReactive({
    nowTime: moment()
      .local()
      .format('HH:mm'),
    time: 1000,
  });

  useEffect(() => {
    return () => {
      state.time = null;
    };
  }, []);

  useInterval(
    () => {
      state.nowTime = moment()
        .local()
        .format('HH:mm');
    },
    state.time,
    { immediate: false },
  );

  return (
    <div className={styles.timeStyle}>
      <MyIcon type="iconFrame1" style={{ fontSize: '14px' }} />
      <font>{state.nowTime}</font>
    </div>
  );
}
