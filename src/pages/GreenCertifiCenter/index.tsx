import React, { useEffect, useRef, useState } from 'react';
// @ts-ignore
import { TRMap } from '@/pages/TRMap';
import { useSetState } from 'ahooks';
import {
  OuterTitle,
  MapTool,
  FooterTool,
  MapCircle,
  StationInfoCard,
  LeftCard,
  LayerTool,
  GreenFooterTool,
  GreenStationInfoCard,
} from '@/pages/LoadSideEnergyCenter/components';
// @ts-ignore
import { initGetMapData } from './service.js';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import { useSize } from 'ahooks';
// @ts-ignore
import useRem from '@/hooks/useRem';
import styles from '@/pages/LoadSideEnergyCenter/index.less';
import _ from 'lodash';
import type IStationObj from '@/pages/LoadSideEnergyCenter/type';
import { getAMap } from '@/pages/TRMap/utils';
import { LabelsData, MENU_CODE, TYPE_LIST } from '@/pages/LoadSideEnergyCenter/helper';
import useInterval from '@/pages/LoadSideEnergyCenter/useInterval.js';
import { getDvaApp } from 'umi';
import { useStaticState } from '#/utils/trHooks';
import emitter from '#/utils/events';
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
  layerThrhidden: boolean;
  greenDataList: IStationObj[];
  activeLayer: 'green' | 'time' | 'person';
}
const GreenCertifiCenter: React.FunctionComponent = () => {
  const menuCode =
    getDvaApp()?._store?.getState()?.global?.configure?.menuCode || 'GreenCertifiCenter';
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
    layerThrhidden: true,
    greenDataList: [],
    activeLayer: 'time',
  });
  const [timeDelay, setTimeDelay] = useState<number>(30000);

  const staticState = useStaticState({
    timer: null,
  });

  const isManScreen =
    menuCode &&
    [
      MENU_CODE.MANAGEMENT_SCREEN,
      MENU_CODE.STORAGE_MONITOR,
      MENU_CODE.GREEN_CERTIFI_CENTER,
    ].includes(menuCode);
  const mapRef = useRef(null); // map实例ref
  const mainRef = useRef(null); // map实例ref
  const size = useSize(mainRef);
  const layerRef = useRef('green');
  useRem(1920);
  useEffect(() => {
    onEnerayFeach();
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

  const clearT = useInterval(() => {
    emitter.emit('__changeCurrentType__', '');
    emitter.emit('__setActiveState__');
    if (!state.layerOnehidden) {
      layerRef.current = 'person';
      setState({
        layerOnehidden: true,
        layerTwohidden: false,
        layerThrhidden: true,
        activeLayer: 'person',
      });
    }
    if (!state.layerTwohidden) {
      layerRef.current = 'green';
      setState({
        layerOnehidden: true,
        layerTwohidden: true,
        layerThrhidden: false,
        activeLayer: 'green',
      });
    }
    if (!state.layerThrhidden) {
      layerRef.current = 'time';
      setState({
        layerOnehidden: false,
        layerTwohidden: true,
        layerThrhidden: true,
        activeLayer: 'time',
      });
    }
  }, timeDelay);

  const onFetchData = async (flag?: boolean) => {
    const res = await initGetMapData({ typeList: TYPE_LIST(isManScreen) });
    if (res?.statusCode === HttpCode.SUCCESS) {
      if (!_.isEmpty(res.data)) {
        const {
          data: { stationData, mapPosition, taskListObj, greenDataList },
        } = res;
        const stationDataList: IStationObj[] = [];
        let mapPositionData: any = {};
        stationData.length &&
          stationData.forEach((item: IStationObj) => {
            if (TYPE_LIST(isManScreen).includes(item.projectType)) {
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
            greenDataList,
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
            layerOnehidden: true,
            layerTwohidden: true,
            layerThrhidden: false,
            greenDataList,
            activeLayer: 'green',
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
      if (
        (state.activeLayer === 'green' && layer && layer !== state.activeLayer) ||
        layer === 'green'
      ) {
        emitter.emit('__changeCurrentType__', '');
      }
      if (layer === 'green' || layer === '') {
        setState({
          layerOnehidden: true,
          layerTwohidden: true,
          layerThrhidden: false,
          activeLayer: 'green',
        });
      } else if (layer === 'time') {
        setState({
          layerOnehidden: false,
          layerTwohidden: true,
          layerThrhidden: true,
          activeLayer: 'time',
        });
      } else if (layer === 'person') {
        setState({
          layerOnehidden: true,
          layerTwohidden: false,
          layerThrhidden: true,
          activeLayer: 'person',
        });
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
        {state.layerThrhidden ? (
          <StationInfoCard mapData={state.mapData} menuCode={'ManagementScreen'} />
        ) : (
          <GreenStationInfoCard mapData={state.greenDataList} menuCode={menuCode} />
        )}
        <MapTool
          mapPosition={state.mapPosition}
          zoom={state.zoom}
          center={state.center}
          menuCode={menuCode}
        />
        {!_.isEmpty(state.mapData) ? (
          !state.layerThrhidden ? (
            <GreenFooterTool
              isManScreen={isManScreen}
              mapData={state.greenDataList}
              menuCode={menuCode}
            />
          ) : (
            <FooterTool
              isManScreen={isManScreen}
              mapData={state.mapData}
              menuCode={'ManagementScreen'}
            />
          )
        ) : null}
        <MapCircle
          mapData={state.activeLayer !== 'green' ? state.mapData : state.greenDataList}
          menuCode={menuCode}
        />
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
          <LayerTool changeLayer={_changeLayer} menuCode={menuCode} />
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
            menuCode={'ManagementScreen'}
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
            menuCode={'ManagementScreen'}
          />
          <LeftCard
            mainSize={size?.height}
            mapData={state.greenDataList}
            otherMapData={state.mapData}
            currentLayer={3}
            key="layer_thr"
            compKey="layer_thr"
            style={{
              transform: state.layerThrhidden ? 'translate(-500px, 0px)' : 'translate(0px, 0px)',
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

export default GreenCertifiCenter;
