import { GaodeMapV1, Scene } from '@antv/l7';
import { Map_Default_Config } from './config';
import { onAMapLoad } from '../../utils';

class FudgeMap {
  constructor() {
    this.current = null;
    this.scene = null;
    this.eventList = [];
    this.eventCallBack = null;
    this.hasBoxSelect = false;
    this.layerObj = {};
    this.l7Config = {};
    this.mapConfig = {};
    this._eventHandle = this.eventHandle.bind(this);
    this.timerObj = {};
    this.markerObj = {};
  }

  clear() {
    this.current = null;
    this.onClearEvent();
    this.scene?.removeAllLayer();
    this.scene?.removeAllMarkers();
    this.scene?.destroy();
    this.scene = null;
    this.eventCallBack = null;
    this.layerObj = null;
    this.eventList = [];
    this.mapConfig = null;
    this.l7Config = null;
    this.markerObj = null;
    Object.keys(this.timerObj).forEach((m) => this.onClearTimer(m));
  }

  onGetTimer(timer) {
    return this.timerObj[timer];
  }

  onClearTimer(timer) {
    const timeInstance = this.timerObj[timer];
    if (timeInstance) {
      clearInterval(timeInstance);
      this.timerObj[timer] = null;
    }
  }

  onAddEvent(list) {
    (list ?? this.eventList).forEach((eventId) => {
      this.scene?.on(eventId, this._eventHandle);
    });
    if (list) {
      this.eventList = [...this.eventList, ...list];
    }
  }

  onClearEvent(list) {
    (list ?? this.eventList).forEach((eventId) => {
      this.scene?.off(eventId, this._eventHandle);
    });
    if (list) {
      this.eventList = this.eventList.filter((e) => !list.includes(e));
    }
  }

  eventHandle(arg1, arg2, arg3) {
    if (arg3) {
      this.eventCallBack && this.eventCallBack(arg3, arg1);
    } else {
      this.eventCallBack && this.eventCallBack(arg1);
    }
  }

  async onInitMap(ref, initConfig = {}) {
    return new Promise(async (resolve) => {
      this.current = ref;
      this.l7Config = initConfig?.l7Config ?? {};
      this.mapConfig = { ...Map_Default_Config, ...(initConfig?.mapConfig ?? {}) };
      await this.onInitScene(initConfig?.mapBgList);
      this.addIconfont(initConfig?.fontList);
      this.scene.once('loaded', () => {
        this.mapConfig.zoom = this.scene.getZoom();
        return resolve({ isOk: true });
      });
    });
  }

  isLoaded() {
    return this.scene?.loaded;
  }
  async onInitScene(mapBgList) {
    const mapInstance = await this.onInitMapInstance(mapBgList);
    this.scene = new Scene({
      id: this.current,
      preserveDrawingBuffer: true,
      offsetCoordinate: false,
      logoVisible: false,
      ...this.l7Config,
      map: new GaodeMapV1({
        mapInstance: mapInstance,
        style: 'blank',
      }),
    });
  }
  async onInitMapInstance(mapBgList = []) {
    await onAMapLoad();
    return new AMap.Map(this.current, {
      ...this.mapConfig,
      layers: this.MapLayers(mapBgList),
    });
  }
  addIconfont(fontList = []) {
    (fontList ?? []).forEach((item) => {
      const { fontFamily, fontPath, iconList } = item;
      this.scene?.addFontFace(fontFamily, fontPath);
      (iconList ?? []).forEach((m) => {
        this.scene?.addIconFont(m.code, m.icon);
      });
    });
  }
}

FudgeMap.prototype.MapLayers = function (list = []) {
  return list
    .map((j) => {
      if (j.type === 'world') {
        return new AMap.DistrictLayer.World({
          zIndex: 10,
          styles: {
            'stroke-width': 0.8,
            fill: function () {
              return '#191A20';
            },
            'coastline-stroke': function () {
              return 'rgba(0,0,0,0)';
            },
            ...(j.styles ?? {}),
          },
        });
      }
      if (j.type === 'country') {
        return new AMap.DistrictLayer.Country({
          zIndex: 10,
          SOC: 'CHN',
          depth: 1,
          styles: {
            'nation-stroke': '#24637E',
            'coastline-stroke': '#24637E',
            'province-stroke': '#24637E',
            // 'city-stroke': '#24637E',//中国特有字段
            fill: function () {
              //中国特有字段
              return '#1C2025';
            },
            ...(j.styles ?? {}),
          },
        });
      }
      return undefined;
    })
    .filter((q) => q !== undefined);
};

FudgeMap.prototype.removeMarkerId = function (markerId) {
  if (this.layerObj[markerId]) {
    this.layerObj[markerId].remove();
    this.scene.removeMarker(this.layerObj[markerId]);
    this.layerObj[markerId] = null;
  }
};

FudgeMap.prototype.resetLayerId = function (layerId) {
  if (this.layerObj[layerId]) {
    this.scene?.removeLayer(this.layerObj[layerId]);
    this.layerObj[layerId] = null;
  }
};

FudgeMap.prototype.getAddress = async function (center = []) {
  return new Promise((resolve) => {
    try {
      let geocoder = new AMap.Geocoder();
      geocoder.getAddress(center, (status, result) => {
        if (status === 'complete' && result?.regeocode?.formattedAddress?.length) {
          resolve(result.regeocode.formattedAddress);
          geocoder = null;
        } else {
          resolve(null);
          geocoder = null;
        }
      });
    } catch (_) {
      resolve(null);
    }
  });
};

FudgeMap.prototype.getLocation = function (address) {
  return new Promise((resolve) => {
    try {
      let geocoder = new AMap.Geocoder();
      geocoder.getLocation(address, (status, result) => {
        if (status === 'complete' && result?.geocodes?.length) {
          resolve(result.geocodes);
          geocoder = null;
        } else {
          resolve(null);
          geocoder = null;
        }
      });
    } catch (_) {
      resolve(null);
    }
  });
};

export default FudgeMap;
