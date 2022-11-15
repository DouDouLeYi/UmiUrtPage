import React, { useEffect, useMemo, useState } from 'react';
import styles from './index.less';
// @ts-ignore
import ScrollRankingBoard from '../scrollRankingBoard';
import { useSetState } from 'ahooks';
import _ from 'lodash';

interface IScrollTaskProps {
  mainSize: number;
  taskList: any[];
  currentType: string;
  taskKey: 'faultTask' | 'planTask';
  menuCode: string;
}

const ScrollTask: React.FunctionComponent<IScrollTaskProps> = (props) => {
  const { mainSize, taskList = [], currentType, taskKey, menuCode } = props;

  const tableConfig = {
    rowNum: 5,
    data: [],
  };
  const [scrollSize, setSize] = useState(0);
  const [config, setConfig] = useSetState({
    ...tableConfig,
  });

  const DEFAULT_TASK_CONFIG = {
    waitTime: 3000,
    carousel: 'single',
  };

  const tableSize = useMemo(() => {
    // 主题size - 左侧上面板宽度 -  header高度 - 面板padding * 2 - 整个面板padding
    const size = _.divide(mainSize && mainSize - 359.41 - 80 - 40 * 2 - 100, 2);
    const rowNum = (size > 0 && _.round(size / 50)) || 1;
    return { size, rowNum };
  }, [mainSize]);

  const tableData = useMemo(() => {
    return currentType
      ? ['EnergyStorageScreenMonitor'].includes(menuCode)
        ? (taskList.length && taskList.filter((item) => item.taskType === currentType)) || []
        : (taskList.length && taskList.filter((item) => item.farmType === currentType)) || []
      : taskList;
  }, [currentType, taskList]);

  useEffect(() => {
    setSize(tableSize.size);
    setConfig({ rowNum: tableSize.rowNum });
  }, [mainSize]);

  return (
    <div className={styles.scrollTask}>
      <ScrollRankingBoard
        config={{
          ...DEFAULT_TASK_CONFIG,
          ...config,
          data: tableData,
        }}
        style={{ height: `${scrollSize}px` }}
        taskKey={taskKey}
        menuCode={menuCode}
      />
      <div
        className={styles.taskBottomMask}
        style={{ height: config.rowNum === 1 ? '25px' : '0.85rem' }}
      />
    </div>
  );
};

export default ScrollTask;
