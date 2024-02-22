import React, { useRef } from 'react';
import { useSetState } from 'ahooks';
import styles from './index.less';
import _ from 'lodash';
import { getDvaApp } from 'umi';
import CapitalManagementScreen from '@/pages/L7GaodeMap/components/CapitalManagementScreen';
import { mockMapData } from './helper';
import useRem from '@/hooks/useRem';

interface IState {
  center: [number, number];
  show: boolean;
  zoom: number;
  mapData: any[];
  mapPosition: any;
  currentLayer: number;
  taskObj: any;
  layerOnehidden: boolean;
  layerTwohidden: boolean;
  taskList: object;
  powerData: object;
}

const L7GaodeMap: React.FunctionComponent = () => {
  const menuCode = getDvaApp()?._store?.getState()?.global?.configure?.menuCode;

  const [state, setState] = useSetState<IState>({
    center: [104.701295, 33.447159],
    show: false,
    zoom: 5.74,
    mapData: mockMapData,
    currentLayer: 0,
    mapPosition: {},
    taskObj: {},
    layerOnehidden: true,
    layerTwohidden: true,
    taskList: [],
    powerData: {},
  });

  useRem(1920);

  const mainRef = useRef(null); // map实例ref
  const newMap = useRef(null);

  const style = { height: '100vh', fontFamily: '"DIN-Medium"' };

  const comp = () => {
    return (
      <>
        <CapitalManagementScreen
          ref={newMap}
          mapPosition={state.mapPosition}
          menuCode={menuCode}
          mapData={state.mapData}
        />
      </>
    );
  };

  return (
    <div
      style={style}
      id="load--source--energy--center"
      ref={mainRef}
      className={styles.energyCenter}
    >
      {comp()}
    </div>
  );
};

export default L7GaodeMap;
