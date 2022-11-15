import React, { useEffect, useMemo, useState } from 'react';
import styles from './index.less';
// @ts-ignore
import ScrollBoard from '../scrollBoard';
import { useSetState } from 'ahooks';
import _ from 'lodash';
// @ts-ignore
import WeatherIcon from '#/components/WeatherIcon';
import type IStationObj from '@/pages/LoadSideEnergyCenter/type';
import { turnToPage } from '../../../helper';
import { MENU_TYPE_CODE } from '@/pages/LoadSideEnergyCenter/helper';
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
    ...TABLE_CONF(props.menuCode),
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
    const size = mainSize && mainSize - 207.28 - 254 - 40 - 100 - 2 - 32;
    const rowNum = (size > 0 && _.round((size - 35) / 35)) || 1;
    return { size, rowNum };
  }, [mainSize]);

  const tableData = useMemo(() => {
    switch (props.menuCode) {
      case MENU_TYPE_CODE.ENERAY_CENTER:
        return (
          (stationData.length &&
            stationData.map((item: IStationObj) => [
              item.deptName,
              item.projectType,
              item.capacity,
              item.power,
              () => <WeatherIcon id={item.weather} />,
            ])) ||
          []
        );
      case MENU_TYPE_CODE.CLOUD_CONTROL:
        return (
          (stationData.length &&
            stationData.map((item: IStationObj) => [
              item.deptName,
              item.projectType,
              item.capacity,
              item.power ? (item.power / 1000).toFixed(2) : item.power,
              () => <WeatherIcon id={item.weather} />,
            ])) ||
          []
        );
      case MENU_TYPE_CODE.GREEN_CERTIFI_CENTER:
        return (
          (stationData.length &&
            stationData.map((item: IStationObj) => [
              item.deptName,
              item.equipmentType,
              item.greenPowerSupply,
              item.greenElectricity,
            ])) ||
          []
        );
      default:
        return (
          (stationData.length &&
            stationData.map((item: IStationObj) => [
              item.deptName,
              item.region,
              item.capacity,
              item.installedPower,
              item.realTimePower,
            ])) ||
          []
        );
    }
  }, [stationData]);

  useEffect(() => {
    setSize(tableSize.size);
    setConfig({ rowNum: tableSize.rowNum });
  }, [mainSize]);

  const _handleTurnPage = (e: any) => {
    const station = stationData.filter((s) => s.deptName === e.ceil);
    turnToPage(station[0].projectType, station[0].deptNum, props.menuCode);
  };

  return (
    <div className={styles.projectList}>
      <ScrollBoard
        config={{ ...config, data: tableData, ...defaultConf }}
        style={{ height: `${scrollSize}px` }}
        onClick={(e) => _handleTurnPage(e)}
        menuCode={props.menuCode}
      />
    </div>
  );
};

export default ProjectList;
