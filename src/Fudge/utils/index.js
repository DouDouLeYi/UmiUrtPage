export * from './district';
import AMapLoader from '@amap/amap-jsapi-loader';

export const onWait = async (timer = 500) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, timer);
  });
};

export const onAMapLoad = async () => {
  return new Promise((resolve) => {
    if (window.AMap) return resolve(true);
    AMapLoader.load({
      key: 'a5830e06993bbb6ab6cf948dad251640', // 申请好的Web端开发者Key，首次调用 load 时必填
      version: '1.4.15', // 指定要加载的 JSAPI 的版本，缺省时默认为 1.4.15
      plugins: [
        'AMap.MarkerClusterer',
        'AMap.DistrictSearch',
        'AMap.Polygon',
        'AMap.Object3D',
        'AMap.Object3DLayer',
        'AMap.DistrictLayer',
        'AMap.Geocoder',
        'AMap.Adaptor',
        'AMap.MouseTool',
      ],
      AMapUI: {
        version: '1.1', // AMapUI 缺省 1.1
        plugins: ['overlay/SimpleMarker'], // 需要加载的 AMapUI ui插件
      },
      Loca: {
        // 是否加载 Loca， 缺省不加载
        version: '1.3.2', // Loca 版本，缺省 1.3.2
      },
    })
      .then((AMap) => {
        return resolve(true);
      })
      .catch(() => {
        return resolve(false);
      });
  });
};
