import React, { useEffect, useRef } from 'react';
// @ts-ignore
import { TRMap } from '@/pages/TRMap';
import { useSetState } from 'ahooks';
import { OuterTitle, MapTool, FooterTool, MapCircle, LeftCard, MapHeader } from './components';
// @ts-ignore
import { initGetMapData } from './service';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import { useSize } from 'ahooks';
// @ts-ignore
import useRem from '@/hooks/useRem';
import styles from './index.less';
import _ from 'lodash';
import type IStationObj from './type';
import { getAMap } from '@/pages/TRMap/utils';
import { LabelsData } from './helper';
import { getDvaApp } from 'umi';
import { useStaticState } from '#/utils/trHooks';
import { OnHistory } from '#/utils/interactive';
import type { TMapObj } from './type';
import { getMock } from './mock';

interface IState {
  center: [number, number];
  show: boolean;
  zoom: number;
  mapData: IStationObj[];
  mapPosition: any;
  currentLayer: number;
  mapObj: TMapObj;
  showCard: boolean;
}
const GtzzEnergyCenter: React.FunctionComponent = () => {
  const menuCode = getDvaApp()?._store?.getState()?.global?.configure?.menuCode;
  const [state, setState] = useSetState<IState>({
    center: [104.701295, 33.447159],
    show: false,
    zoom: 5.74,
    mapData: [],
    currentLayer: 0,
    mapPosition: {},
    // @ts-ignore
    mapObj: {},
    showCard: true,
  });
  const staticState = useStaticState({
    timer: null,
  });

  const mapRef = useRef(null); // map实例ref
  const mainRef = useRef(null); // map实例ref
  const size = useSize(mainRef);

  useRem(1920);
  useEffect(() => {
    onEnergyFetch();
    return () => {
      clearInterval(staticState?.timer);
      mainRef?.current?.destroy();
    };
  }, []);

  // 能源中心 请求数据
  const onEnergyFetch = () => {
    onFetchData();
    // 3 创建倒计时
    staticState.timer = setInterval(() => {
      onFetchData(true);
    }, 60 * 1000);
    // 4 组件销毁 清楚倒计时
  };

  const onFetchData = async (flag?: boolean) => {
    const res: any = await getMock();
    if (res?.statusCode === HttpCode.SUCCESS) {
      if (!_.isEmpty(res.data)) {
        const {
          data: { stationData, mapPosition, mapObj },
        } = res;
        const stationDataList: IStationObj[] = [];
        let mapPositionData: any = {};
        stationData.length &&
          stationData.forEach((item: IStationObj) => {
            stationDataList.push({
              ...item,
              latitude: Number(item.latitude),
              longitude: Number(item.longitude),
              projectType: item.deptType,
              contractCapacity: Number(item.contractCapacity),
              equipmentCount: Number(item.equipmentCount),
              capacity: item.contractCapacity,
            });
          });
        if (flag) {
          setState({
            mapData: stationDataList || [],
            mapObj,
          });
          return;
        }
        if (!_.isEmpty(mapPosition)) {
          mapPositionData = JSON.parse(mapPosition);
          const center = mapPositionData?.center || [104.701295, 33.447159];
          const zoom = mapPositionData?.zoom || 5.74;
          mapRef.current && mapRef.current.setZoomAndCenter(zoom, center, true, 1);
        }
        setState({
          mapData: stationDataList || [],
          mapObj,
          mapPosition: mapPositionData,
          zoom: mapPositionData?.zoom || 5.74,
          center: mapPositionData?.center || [104.701295, 33.447159],
        });
        setTimeout(() => {
          setState({
            showCard: false,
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
        viewMode="3D"
      >
        {/* 自定义组件 */}
        {!_.isEmpty(state.mapData) && (
          <>
            <MapTool mapPosition={state.mapPosition} zoom={state.zoom} center={state.center} />
            <FooterTool mapData={state.mapData} />
          </>
        )}
        <MapCircle mapData={state.mapData} />
      </TRMap>
    );
  };

  const _handleOperate = async (value: {
    type: string;
    name?: string;
    currentType?: string;
    filterData?: IStationObj[];
    socialContriObj?: object;
  }) => {
    const { name, type, currentType, socialContriObj } = value || {};
    switch (type) {
      case 'socialContribution':
        /* await TRDrawer.show(
          {
            params: {},
            stationData: state.mapData,
            deptPower: state.mapObj.deptPower,
            drawerWidth: '100%',
            currentType,
            socialContriObj,
            originParams: {
              propsButtonType: 'back',
              title: {
                firstTitle: name,
              },
            },
          },
          SocialDrawer,
        ); */
        break;
      case 'showSetting':
        /* await TRDrawer.show(
          {
            params: {},
            stationData: state.mapData,
            drawerWidth: '100%',
            originParams: {
              propsButtonType: 'back',
              title: {
                firstTitle: '数据维护',
              },
            },
            handleFreshTable: () => onFetchData(true),
          },
          Setting,
        ); */
        break;
      case 'winAndPv':
        OnHistory({
          path: '/photovoltaic/CenterMonitor',
          params: {},
          openType: 0,
        });
        break;
      default:
        break;
    }
  };

  return (
    <div
      style={style}
      id="load--source--energy--center"
      ref={mainRef}
      className={styles.energyCenter}
    >
      {state.show && !_.isEmpty(state.mapData) && (
        <>
          <MapHeader
            mapData={state.mapData}
            mapObj={state.mapObj}
            mainWidth={size?.width || 0}
            style={{
              top: state.showCard ? '-100px' : '170px',
              transition: 'top 2s',
            }}
          />
          <OuterTitle handleSet={_handleOperate} />
          <LeftCard
            mainSize={size?.height || 0}
            mapData={state.mapData}
            currentLayer={0}
            style={{
              transform: state.showCard ? 'translate(-500px, 0px)' : 'translate(0px, 0px)',
              transition: 'transform 2s',
            }}
            menuCode={menuCode}
            handleOperate={_handleOperate}
            deptPower={state.mapObj.deptPower}
          />
          <LeftCard
            mainSize={size?.height || 0}
            mapData={state.mapData}
            currentLayer={1}
            style={{
              transform: state.showCard ? 'translate(500px, 0px)' : 'translate(0px, 0px)',
              transition: 'transform 2s',
              right: '20px',
              left: 'unset',
            }}
            menuCode={menuCode}
            handleOperate={_handleOperate}
            chartMap={state.mapObj.chartMap}
            lineData={state.mapObj.lineData}
          />
        </>
      )}
      {comp()}
    </div>
  );
};

export default GtzzEnergyCenter;
