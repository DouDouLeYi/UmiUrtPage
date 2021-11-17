import React from 'react';
import { useReactive } from 'ahooks';
import JKEmpty from '@/components/JKEmpty';
import { ImageRes } from '@/assets/img/control/index';
import styles from './style.less';

export default function WorksSchedule() {
  const state = useReactive({
    current: 1,
    size: 10,
    pageTotal: 100,
    loading: true,
    tableLoading: true,
    dataSource: [],
    errorMsg: '',
  });

  return (
    <div className={styles.worksSchedule}>
      <JKEmpty
        isBorder={false}
        icon={ImageRes[state.errorMsg.length > 0 ? 'system_error' : 'work_empty']}
        description={state.errorMsg.length > 0 ? state.errorMsg : '暂无数据'}
      />
    </div>
  );
}
