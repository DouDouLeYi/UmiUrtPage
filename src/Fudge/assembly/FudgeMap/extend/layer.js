import FudgeMap from '../map';
import { getProvinceData } from '../../../utils';
import { onInitDefaultLayer } from './layerWrapper';
import { Marker } from '@antv/l7';

FudgeMap.prototype.onGetLayer = function (layerId, layerType = '', otherConfig) {
  if (!this.layerObj[layerId] && layerType) {
    this.layerObj[layerId] = onInitDefaultLayer(layerType, otherConfig);
    !otherConfig?.isNotAdd && this.scene?.addLayer(this.layerObj[layerId]);
  }
  return this.layerObj[layerId];
};

FudgeMap.prototype.addWallLayer = async function (layerId, data = {}) {
  const res = await getProvinceData();
  const {
    codeKey = 'adcode',
    list = [],
    otherLayers = [],
    otherConfig = {},
    layerType = 'PolygonLayer',
    hasText = true,
  } = data;
  const wallList = [];
  const featuresList = [];
  (res?.features ?? []).forEach((feature) => {
    if (list.includes(feature.properties?.[codeKey] + '')) {
      wallList.push(feature);
      if (feature.properties.center) {
        featuresList.push({
          x: feature.properties.center[0],
          y: feature.properties.center[1],
          name: feature.properties.name,
        });
      }
    }
  });
  const wallLayer = this.onGetLayer(layerId, layerType, otherConfig);
  wallLayer.setData({ type: 'FeatureCollection', features: wallList });
  otherLayers.forEach((layerData) => {
    const { id, layerType } = layerData;
    if (id && layerType) {
      const cLayer = this.onGetLayer(`${layerId}${id}`, `${layerType}`, layerData?.otherConfig);
      cLayer.setData({ type: 'FeatureCollection', features: wallList });
    }
  });
  if (!hasText) return;
  await this.addProvinceTextLayer(`${layerId}text`, featuresList, {
    color: '#fff',
    style: {
      raisingHeight: 200000,
      textAllowOverlap: true,
      stroke: '#000', // 描边颜色
      strokeWidth: 0.2, // 描边宽度
    },
  });
};

FudgeMap.prototype.addProvinceTextLayer = async function (layerId, data, otherConfig = {}, parser) {
  let res = data ? {} : await getProvinceData();
  let features = [];
  if (!data) {
    (res?.features ?? []).map((j) => {
      if (j.properties.center) {
        features.push({
          x: j.properties.center[0],
          y: j.properties.center[1],
          name: j.properties.name,
        });
      }
    });
  } else {
    features = data;
  }
  const pointLayer = this.onGetLayer(layerId, 'PointLayer', {
    shapeField: 'name',
    shapeValue: 'text',
    ...otherConfig,
  });
  pointLayer.setData(features, {
    parser: parser ?? {
      type: 'json',
      x: 'x',
      y: 'y',
    },
  });
};
/**
 * 添加南沙群岛图例
 * @param layerId
 * @param el  图片元素
 * @returns {Promise<void>}
 */
FudgeMap.prototype.addNanShaLayer = async function (layerId = 'polygon', el) {
  this.removeMarkerId(layerId);
  let mMarker = new Marker({ element: el }).setLnglat({ lng: 126, lat: 20 });
  this.scene?.addMarker(mMarker);
};

FudgeMap.prototype.addAreaLayerWithGeo = async function (layerId = 'areaLayer', options, data) {
  if (!data) return;
  const { otherLayers = [], otherConfig = {}, hasText = true } = options;
  const areaLayer = this.onGetLayer(layerId, 'AreaPolygonLayer', otherConfig);
  areaLayer.setData(data);
  otherLayers.forEach((layerData) => {
    const { id, layerType } = layerData;
    if (id && layerType) {
      const cLayer = this.onGetLayer(`${layerId}${id}`, `${layerType}`, layerData?.otherConfig);
      cLayer.setData(data);
    }
  });
  if (!hasText) return;
  await this.addProvinceTextLayer(
    `${layerId}text`,
    data,
    {
      color: '#fff',
      style: {
        textAllowOverlap: true,
        stroke: '#000', // 描边颜色
        strokeWidth: 0.2, // 描边宽度
      },
    },
    {},
  );
};
