export const getAMap = () => {
  return window.AMap || window.proxy.AMap;
};

export const hasWindow = typeof window !== 'undefined';

/**
 * 将经纬度转换为AMap.LngLat对象
 * @param position
 * @returns AMap.LngLat
 */
export const toLnglat = (position) => {
  if (!position) return null;

  // 高德原生 AMap.LngLat 类
  if ('getLng' in position && 'getLat' in position) {
    return position;
  }
  let lng = 0;
  let lat = 0;
  if (Array.isArray(position)) {
    lng = position[0];
    lat = position[1];
  } else if ('lng' in position && 'lat' in position) {
    lng = position.lng;
    lat = position.lat;
  } else if ('longitude' in position && 'latitude' in position) {
    lng = position.longitude;
    lat = position.latitude;
  }

  const AMap = getAMap();

  if (hasWindow && AMap) {
    return new AMap.LngLat(lng, lat);
  }

  return null;
};

/**
 * 将字符串的首字母大写
 * @param str
 * @returns
 */
export const toCapitalString = (str) => {
  return str[0].toUpperCase() + str.slice(1, str.length);
};

/**
 * 将普通数据转换为 AMap.Pixel 类
 * @param offset
 * @returns
 */
export const toPixel = (offset) => {
  if (!offset) return null;

  // 高德原生 AMap.Pixel 类
  if ('getX' in offset && 'getY' in offset) {
    return offset;
  }

  let x = 0;
  let y = 0;
  if (Array.isArray(offset)) {
    x = offset[0];
    y = offset[1];
  } else if ('x' in offset && 'y' in offset) {
    x = offset.x;
    y = offset.y;
  }

  const AMap = getAMap();

  if (hasWindow && AMap) {
    return new AMap.Pixel(x, y);
  }

  return null;
};

/**
 * 是否是方法
 * @param arg
 * @returns
 */
export const isFun = (arg) => {
  return !!arg && typeof arg === 'function';
};

export function buildCreateOptions(props, allProps, converterMap) {
  const options = {};

  const getSetterValue = (key, props) => {
    if (key in converterMap) {
      return converterMap[key](props[key]);
    }
    return props[key];
  };

  allProps.forEach((key) => {
    if (key in props) {
      if (key !== 'visible') {
        options[key] = getSetterValue(key, props);
      }
    }
  });
  return options;
}
