import React, { useEffect, useMemo, useState } from 'react';
import styles from './index.less';
// @ts-ignore
import ScrollBoard from '../scrollBoard';
import { useSetState } from 'ahooks';
import _ from 'lodash';
// @ts-ignore
import WeatherIcon from '#/components/WeatherIcon';
import type IStationObj from '@/pages/GtzzEnergyCenter/type';
import { turnToPage } from '../../../helper';
import { TABLE_CONF } from './helper';

interface IAppProps {
  mainSize: number;
  stationData: IStationObj[];
  menuCode: string;
}

const ProjectList: React.FunctionComponent<IAppProps> = (props) => {
  const defaultConf = {
    headerBGC: 'transparent',
    carousel: 'page',
    headerHeight: 22,
    rowHeight: 35,
    headerStyle: {
      marginBottom: '6px',
    },
    waitTime: 5000,
    align: ['left', 'center', 'center', 'center', 'center'],
    oddRowBGC: 'transparent',
    evenRowBGC: '',
    ...TABLE_CONF(),
  };
  const tableConfig = {
    data: [],
    rowNum: 2,
  };
  const { mainSize, stationData } = props;
  const [scrollSize, setSize] = useState(0);
  const [config, setConfig] = useSetState({
    ...tableConfig,
  });

  const tableSize = useMemo(() => {
    // 主题size - 左侧上面板宽度 - 左侧中面板宽度 - header高度 - 面板padding - table padding
    const size = mainSize && mainSize - 247 - 306 - 40 - 100 - 2 - 32 - 2;
    const rowNum = (size > 0 && _.round((size - 35) / 35)) || 1;
    return { size, rowNum };
  }, [mainSize]);

  const tableData = useMemo(() => {
    return (
      (stationData.length &&
        stationData.map((item: IStationObj) => [
          item.deptName,
          item.projectType,
          item.capacity,
          item.equipmentCount,
          () => <WeatherIcon id={item.weather} />,
        ])) ||
      []
    );
  }, [stationData]);

  useEffect(() => {
    setSize(tableSize.size);
    setConfig({ rowNum: tableSize.rowNum });
  }, [mainSize]);

  const _handleTurnPage = (e: any) => {
    const station = stationData.filter((s) => s.deptName === e.ceil);
    turnToPage(station[0].projectType, station[0].deptNum);
  };

  return (
    <div className={styles.projectList}>
      <ScrollBoard
        config={{ ...config, data: tableData, ...defaultConf }}
        style={scrollSize < 0 ? {} : { height: `${scrollSize}px` }}
        onClick={(e) => _handleTurnPage(e)}
        menuCode={props.menuCode}
      />
    </div>
  );
};

export default ProjectList;
