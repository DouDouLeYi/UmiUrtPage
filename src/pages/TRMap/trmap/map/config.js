import { toLnglat } from '../../utils';

/** 动态属性 */
export const NativeDynamicProps = [
  'layers',
  'zoom',
  'zooms',
  'center',
  'labelzIndex',
  'lang',
  'mapStyle',
  'features',
  // defaultCursor
  'cursor',
  'pitch',
  'mask',
  'defaultLayer',
  'layers',
  'showLabel',
];

/** 状态属性 */
export const StatusDynamicProps = [
  'animateEnable',
  'doubleClickZoom',
  'dragEnable',
  'isHotspot',
  'jogEnable',
  'keyboardEnable',
  'pitchEnable',
  'resizeEnable',
  'rotateEnable',
  'scrollWheel',
  'touchZoom',
  'zoomEnable',
];

/** 静态属性 */
export const StaticProps = [
  'view',
  // 'crs',
  'showIndoorMap',
  'indoorMap',
  'expandZoomRange',
  'touchZoomCenter',
  'showBuildingBlock',
  'viewMode',
  'buildingAnimation',
  'skyColor',
];

export const wrapperStyle = {
  width: '100%',
  height: '100%',
  position: 'relative',
};

export const containerStyle = {
  width: '100%',
  height: '100%',
};

export const allProps = NativeDynamicProps.concat(StatusDynamicProps, StaticProps);

export const setterMap = {
  zoom(zoom, map) {
    if (map) {
      map.setZoom(zoom);
    }
  },
  cursor(cursor, map) {
    if (map) {
      map.setDefaultCursor(cursor);
    }
  },
  labelzIndex(index, map) {
    if (map) {
      map.setLabelzIndex(index);
    }
  },
};

export const converterMap = {
  center: toLnglat,
  mapStyle: (str) => {
    if (str.indexOf('amap://styles') === 0) {
      return str;
    }
    return `amap://styles/${str}`;
  },
};
