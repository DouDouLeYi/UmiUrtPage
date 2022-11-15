import React, { useEffect, useRef, useState } from 'react';
// @ts-ignore
import { TRMap } from '@/pages/TRMap';
import { useSetState, useReactive } from 'ahooks';
import {
  OuterTitle,
  MapTool,
  FooterTool,
  MapCircle,
  StationInfoCard,
  LeftCard,
  LayerTool,
} from './components';
// @ts-ignore
import { initGetMapData, conformCloudmonitor } from './service';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import { useSize } from 'ahooks';
// @ts-ignore
import useRem from '@/hooks/useRem';
import styles from './index.less';
import _ from 'lodash';
import type IStationObj from './type';
import { getAMap } from '@/pages/TRMap/utils';
import { LabelsData, MENU_CODE, TYPE_LIST, MENU_TYPE_CODE, getDeptNums } from './helper';
import useInterval from './useInterval.js';
import { getDvaApp } from 'umi';
import { getDataPower } from '@/services/power';
import { useStaticState } from '#/utils/trHooks';

interface IState {
  center: [number, number];
  show: boolean;
  zoom: number;
  mapData: IStationObj[];
  mapPosition: any;
  currentLayer: number;
  taskObj: any;
  layerOnehidden: boolean;
  layerTwohidden: boolean;
  // deptNums: string[];
}
const LoadSideEnergyCenter: React.FunctionComponent = () => {
  const menuCode = getDvaApp()?._store?.getState()?.global?.configure?.menuCode;
  const [state, setState] = useSetState<IState>({
    center: [104.701295, 33.447159],
    show: false,
    zoom: 5.74,
    mapData: [],
    currentLayer: 0,
    mapPosition: {},
    taskObj: {},
    layerOnehidden: true,
    layerTwohidden: true,
  });
  const [timeDelay, setTimeDelay] = useState<number>(30000);
  const stateReact = useReactive<any>({
    deptNums: [],
  });
  const staticState = useStaticState({
    timer: null,
  });

  const isManScreen =
    menuCode && [MENU_CODE.MANAGEMENT_SCREEN, MENU_CODE.STORAGE_MONITOR].includes(menuCode);
  const mapRef = useRef(null); // map实例ref
  const mainRef = useRef(null); // map实例ref
  const size = useSize(mainRef);

  useRem(1920);
  useEffect(() => {
    switch (menuCode) {
      case MENU_TYPE_CODE.ENERAY_CENTER:
        onEnerayFeach();
        break;
      case MENU_TYPE_CODE.CLOUD_CONTROL:
        onControlFeach();
        break;
      default:
        onControlFeach();
        break;
    }
    return () => {
      clearInterval(staticState?.timer);
      mainRef?.current?.destroy();
    };
  }, []);

  // 能源中心 请求数据
  const onEnerayFeach = () => {
    onFetchData();
    // 3 创建倒计时
    staticState.timer = setInterval(() => {
      onFetchData(true);
    }, 60 * 1000);
    // 4 组件销毁 清楚倒计时
  };

  // 云集控请求
  const onControlFeach = async () => {
    const res: any = await getDataPower(menuCode);
    if (res.statusCode === HttpCode.SUCCESS) {
      const manageList = res?.powers?.find((v: any) => v.source === 'web')?.json?.manageList ?? [];
      const deptNums = getDeptNums(manageList);
      stateReact.deptNums = [...new Set([...deptNums])];
      onFetchData();
      staticState.timer = setInterval(() => {
        onFetchData(true);
      }, 60 * 1000);
    }
  };

  const clearT = useInterval(() => {
    setState({
      layerOnehidden: !state.layerOnehidden,
      layerTwohidden: !state.layerTwohidden,
    });
  }, timeDelay);

  const onFetchData = async (flag?: boolean) => {
    let res: any = null;
    switch (menuCode) {
      case MENU_TYPE_CODE.ENERAY_CENTER:
        res = await initGetMapData({ typeList: TYPE_LIST(isManScreen) });
        break;
      case MENU_TYPE_CODE.CLOUD_CONTROL:
        res = await conformCloudmonitor(stateReact.deptNums, menuCode);
        break;
      default:
        res = await conformCloudmonitor(stateReact.deptNums, menuCode);
        break;
    }
    if (res?.statusCode === HttpCode.SUCCESS) {
      if (!_.isEmpty(res.data)) {
        const {
          data: { stationData, mapPosition, taskListObj },
        } = res;
        const stationDataList: IStationObj[] = [];
        let mapPositionData: any = {};
        stationData.length &&
          stationData.forEach((item: IStationObj) => {
            if (['EnergyStorageScreenMonitor'].includes(menuCode)) {
              stationDataList.push({
                ...item,
                latitude: Number(item.latitude),
                longitude: Number(item.longitude),
                projectType: item?.protectedType || '',
                power: item?.realTimePower || '',
                useDeptFlag: true,
              });
            } else if (TYPE_LIST(isManScreen).includes(item.projectType)) {
              stationDataList.push({
                ...item,
                latitude: Number(item.latitude),
                longitude: Number(item.longitude),
              });
            }
          });
        if (flag) {
          setState({
            mapData: stationDataList || [],
            taskObj: taskListObj || {},
          });
          return;
        }
        if (!_.isEmpty(mapPosition)) {
          mapPositionData = JSON.parse(mapPosition);
          const center = mapPositionData?.center || [104.701295, 33.447159];
          const zoom = mapPositionData?.zoom || 5.74;
          mapRef.current && mapRef.current.setZoomAndCenter(zoom, center, true, 1);
        }
        setTimeout(() => {
          setState({
            mapData: stationDataList || [],
            mapPosition: mapPositionData,
            taskObj: taskListObj || {},
            zoom: mapPositionData?.zoom || 5.74,
            center: mapPositionData?.center || [104.701295, 33.447159],
            layerOnehidden: false,
          });
        }, 0);
      }
    }
  };

  const mapEvents = {
    click: () => {
      // message.info(`点击的坐标为${e.lnglat}`);
    },
    created: () => {
      // map实例创建
    },
    complete: () => {
      setState({ show: true });
      const AMap = getAMap();
      const layer = new AMap.LabelsLayer({
        collision: false,
        zIndex: 13,
        animation: true,
      });
      for (let i = 0; i < LabelsData.length; i++) {
        const labelsMarker = new AMap.LabelMarker(LabelsData[i]);
        layer.add(labelsMarker);
      }
      mapRef.current && mapRef.current.add(layer);
    },
    zoomchange: () => {},
  };
  const style = { height: '100vh', fontFamily: '"DIN-Medium"' };

  const _changeLayer = (layer: string, whetherExpand: boolean) => {
    if (whetherExpand) {
      clearT();
      if (layer === 'time' || layer === '') {
        setState({ layerOnehidden: false, layerTwohidden: true });
      } else {
        setState({ layerTwohidden: false, layerOnehidden: true });
      }
    } else {
      setTimeDelay(timeDelay + 1);
    }
  };
  const comp = () => {
    return (
      <TRMap
        showLabel={false}
        zoom={state.zoom}
        center={state.center}
        plugins={['AMap.DistrictLayer', 'AMap.MouseTool']}
        features={['bg', 'point']}
        loadedKey="LoadSideEnergyCenter"
        events={mapEvents}
        layerIds={['disWorld', 'disCountry']}
        ref={mapRef}
      >
        {/* 自定义组件 */}
        <StationInfoCard mapData={state.mapData} menuCode={menuCode} />
        <MapTool
          mapPosition={state.mapPosition}
          zoom={state.zoom}
          center={state.center}
          menuCode={menuCode}
        />
        <FooterTool isManScreen={isManScreen} mapData={state.mapData} menuCode={menuCode} />
        <MapCircle mapData={state.mapData} />
      </TRMap>
    );
  };

  return (
    <div
      style={style}
      id="load--source--energy--center"
      ref={mainRef}
      className={styles.energyCenter}
    >
      {state.show && (
        <>
          <OuterTitle menuCode={menuCode} />
          <LayerTool changeLayer={_changeLayer} />
          <LeftCard
            mainSize={size?.height}
            mapData={state.mapData}
            currentLayer={0}
            key="layer_one"
            compKey="layer_one"
            style={{
              transform: state.layerOnehidden ? 'translate(-500px, 0px)' : 'translate(0px, 0px)',
              transition: 'transform 2s',
            }}
            menuCode={menuCode}
          />
          <LeftCard
            mainSize={size?.height}
            mapData={state.mapData}
            taskObj={state.taskObj}
            currentLayer={1}
            key="layer_two"
            compKey="layer_two"
            style={{
              transform: state.layerTwohidden ? 'translate(-500px, 0px)' : 'translate(0px, 0px)',
              transition: 'transform 2s',
            }}
            menuCode={menuCode}
          />
        </>
      )}
      {comp()}
    </div>
  );
};

export default LoadSideEnergyCenter;
