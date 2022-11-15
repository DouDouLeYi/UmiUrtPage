import React, { useEffect, useMemo, useState } from 'react';
import { DY_FH_ENUM, LENGD_LIST, MAP_OBJ } from './helper';
import styles from './index.less';
import { useMap } from '@/pages/TRMap';
import _ from 'lodash';
import type IStationObj from '../../type';
import emitter from '#/utils/events';
interface IFooterToolProps {
  mapData: IStationObj[];
  isManScreen: boolean;
  menuCode: string;
}
const PROJECT_TYPE = {
  fan: '风电',
  pv: '光伏',
  cn: '储能',
};
const DYFH_TYPE = {
  dy: 'DY_STATION_CODE',
  fh: 'FH_STATION_CODE',
};

let clickFlag: boolean = false;
let allMarkers: any[] = [];
let labelMarker: any[] = [];
const FooterTool: React.FC<IFooterToolProps> = (props) => {
  const { mapData: stationData, isManScreen, menuCode = '' } = props;
  const { map } = useMap();
  const [state, setState] = useState({
    activedType: 'all',
  });

  const setActiveState = () => {
    setState({ activedType: 'all' });
  };

  useEffect(() => {
    emitter.addListener('__setActiveState__', setActiveState);
    return () => {
      emitter.removeListener('__setActiveState__', setActiveState);
      clickFlag = false;
      allMarkers = [];
    };
  }, []);

  const stationCountObj = useMemo(() => {
    const _fanNumber = stationData.filter((item) => item.projectType === '风电').length;
    const _pvNumber = stationData.filter((item) => item.projectType === '光伏').length;
    const _cnNumber = stationData.filter((item) => item.projectType === '储能').length;
    const _dyNumber = stationData.filter((item) => item.deptFlag === 'DY_STATION_CODE').length;
    const _fhNumber = stationData.filter((item) => item.deptFlag === 'FH_STATION_CODE').length;
    return {
      all: stationData.length,
      fan: _fanNumber,
      pv: _pvNumber,
      cn: _cnNumber,
      dy: _dyNumber,
      fh: _fhNumber,
    };
  }, [stationData]);

  const _handleFilter = (type: string) => {
    setState({
      activedType: type,
    });
    // 返回添加的覆盖物对象，可选类型包括marker、circle、polyline、polygon； Type可缺省，缺省时返回所有覆盖物（marker、circle、polyline、polygon）。
    // 返回结果不包含官方覆盖物等，比如定位marker，周边搜索圆等
    if (!clickFlag) {
      clickFlag = true;
      allMarkers =
        map && map.getAllOverlays('marker').filter((a) => a.CLASS_NAME === 'AMap.Marker');
      labelMarker =
        map && map.getAllOverlays('marker').filter((l) => l.CLASS_NAME === 'AMap.LabelMarker');
    }
    // 左侧面板
    emitter.emit('__changeCurrentType__', MAP_OBJ[type]);
    if (!_.isEmpty(allMarkers)) {
      const currentMarkers: any[] =
        type === 'all'
          ? allMarkers
          : ['EnergyStorageScreenMonitor'].includes(menuCode)
          ? allMarkers.filter((marker) => {
              return marker.getExtData()?.deptFlag === DYFH_TYPE[type];
            })
          : allMarkers.filter((marker) => {
              return marker.getExtData()?.projectType === PROJECT_TYPE[type];
            });
      map.clearMap();
      if (currentMarkers.length > 0) {
        map.add(currentMarkers);
        map.add(labelMarker);
      }
    }
  };

  return (
    <div className={styles.footerTool} key="load-source-footerTool">
      <div className={styles.innerBox}>
        {(['EnergyStorageScreenMonitor'].includes(menuCode)
          ? DY_FH_ENUM(stationCountObj)
          : LENGD_LIST(isManScreen)
        ).map((item) => {
          return (
            <div
              className={`${styles.oneLengd} ${
                state.activedType === 'all'
                  ? ''
                  : state.activedType !== item.key
                  ? styles.oneNoLengd
                  : ''
              }`}
              key={item.key}
              data-key-type={item.key}
              onClick={() => _handleFilter(item.key)}
            >
              <div className={styles.dot} style={{ backgroundColor: item?.bgColor }} />
              <span className={styles.spacing}>{item.name}</span>
              {stationCountObj[item.key]}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FooterTool;
