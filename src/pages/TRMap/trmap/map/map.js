import { usePropsReactive } from '../../hooks';
import React, { useRef, useEffect, useState } from 'react';
import CusDistrictLayer from '../../CusDistrictLayer';
import { getAMap } from '../../utils';
import {
  allProps,
  setterMap,
  converterMap,
  wrapperStyle,
  containerStyle,
  StatusDynamicProps,
} from './config';
import './index.less';

export const BaseMap = (props = {}) => {
  const { loadedKey = '', layers = [] } = props;
  const mapWrapper = useRef();
  const instanceObj = useRef();
  const [mapLoaded, setMapLoaded] = useState(false);

  const { loaded, prevProps, onInstanceCreated } = usePropsReactive(props, instanceObj, {
    setterMap,
    converterMap,
  });

  useEffect(() => {
    createInstance().then(() => {
      props.onMapCreate?.(instanceObj.current);
      onInstanceCreated?.(instanceObj.current);
    });
    instanceObj.current.on('complete', function () {
      // 地图加载完成
      setMapLoaded(true);
    });
    return () => {
      instanceObj.current.destroy();
      instanceObj.current.clearMap();
    };
  }, []);

  useEffect(() => {
    if (loaded) {
      updateMapProps(prevProps, props);
    }
  }, [props]);

  /** 创建地图实例 */
  const createInstance = () => {
    const options = buildCreateOptions();
    const AMap = getAMap();
    instanceObj.current = new AMap.Map(mapWrapper.current, {
      ...options,
      layers: [...layers, ...CusDistrictLayer(AMap, props)],
    });
    return Promise.resolve();
  };

  /** 获取创建地图的参数 */
  const buildCreateOptions = () => {
    const options = {};
    allProps.forEach((key) => {
      if (key in props) {
        options[key] = getSetterValue(key, props);
      }
    });
    return options;
  };

  const getSetterValue = (key, props) => {
    if (key in converterMap) {
      return converterMap[key](props[key]);
    }
    return props[key];
  };

  const updateMapProps = (prevProps, nextProps) => {
    const nextMapStatus = {};
    let statusChangeFlag = false;
    StatusDynamicProps.forEach((key) => {
      if (key in nextProps) {
        if (detectPropChanged(key, prevProps, nextProps)) {
          statusChangeFlag = true;
          nextMapStatus[key] = nextProps[key];
        }
      }
    });
    // 通过map.setStatus方法动态设置地图状态 https://lbs.amap.com/demo/javascript-api/example/map/set-map-status
    statusChangeFlag && instanceObj.current.setStatus(nextMapStatus);
  };

  const detectPropChanged = (key, prevProps, nextProps) => {
    return prevProps[key] !== nextProps[key];
  };
  return (
    <div style={wrapperStyle} data-trmap-ele data-map-loaded={`${loaded}-${loadedKey}`}>
      <div ref={mapWrapper} style={containerStyle} />
      <div>{mapLoaded && props.children}</div>
    </div>
  );
};
