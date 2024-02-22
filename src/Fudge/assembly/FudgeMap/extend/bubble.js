import FudgeMap from '../map';
import _ from 'lodash';
import { Marker } from '@antv/l7';

/**
 * 气泡层的添加
 * @param layerId {String} 图层唯一标识
 * @param type {String} 气泡类型
 * @param data {Object} 配置数据
 * @param data.bubbleConf {Object} 气泡配置对象  详情配置看 animationBubbleLayer
 * @param data.markerConf {Object} 文字配置对象  详细配置看 addBubbleTextLayer
 * @param data.selectMarkerList {List} 已选中的文字数组对象
 * @param data.showMarker {Boolean} 是否显示maker 层
 * @param data.eventList {List} 监听事件的列表
 * @param data.clickHandler {Function} 事件层的回调函数
 *
 */
FudgeMap.prototype.addBubbleLayer = async function (layerId, data, type) {
  const { list, showMarker, clickHandler, selectMarkerList, eventList, bubbleConf, markerConf } =
    data ?? {};
  const isIcon = type === 'icon';
  this.resetLayerId(layerId);
  cancelAnimationFrame(this.animationFrame);
  //气泡层
  if (['wave', 'breathe'].includes(type)) {
    this.animationBubbleLayer({ list, type, layerId, bubbleConf });
  }
  //气泡文字层
  this.addBubbleTextLayer({
    list,
    show: showMarker,
    isIcon,
    selectMarkerList,
    markerConf,
  });
  //气泡事件层
  this.bubbleEventLayer({
    list,
    isIcon,
    clickHandler,
    eventList: eventList,
    bubbleConf,
  });
};

/**
 * 添加动画层
 * @param {*[]} list  数据
 * @param {String} layerId  图层唯一标识
 * @param {String} type    气泡类型
 * @param {Object} bubbleConf  气泡配置
 * @param {String} bubbleConf.bubbleSizeId  气泡大小取值 和 静态图标Icon取值一致
 * @param {String} bubbleConf.bubbleColorId  气泡颜色取值
 * @param {Object} bubbleConf.bubbleColor  气泡颜色对象
 * @param {String} bubbleConf.waveSizeId  波纹大小取值
 * @param {String} bubbleConf.waveColorId  波纹颜色唯一标识
 * @param {Object} bubbleConf.waveColor  波纹颜色对象
 * @param {Object} bubbleConf.bubbleStaticIcon  静态Icon对象
 * @param {Number} bubbleConf.bubbleStaticSize  静态Icon大小 默认20
 * @param {Number} bubbleConf.bubbleSize  气泡大小设置后大小固定
 *
 */
FudgeMap.prototype.animationBubbleLayer = function ({
  list = [],
  layerId = 'animationBubble',
  type,
  bubbleConf,
}) {
  if (!bubbleConf) return;
  const {
    bubbleSizeId,
    bubbleColorId,
    bubbleSize,
    bubbleColor = {},
    waveSizeId,
    waveColorId,
    waveColor = {},
  } = bubbleConf;
  if (!bubbleSizeId) return;

  let radiusObj = {};
  let seepObj = {};
  let isReduceObj = {};
  let sizeObj = {};
  let flagNumber = 0;
  let lastSize = 0;
  const { max, maxCap } = bubbleSize
    ? { max: bubbleSize, maxCap: bubbleSize }
    : numberAver(list, bubbleSizeId, waveSizeId);
  const isWave = ['wave'].includes(type);
  const layer = this.onGetLayer(layerId, 'CanvasLayer')
    .style({
      zIndex: 10,
      update: 'always',
      drawingOnCanvas: (option) => {
        const { size, ctx, mapService, canvas } = option;
        const [width, height] = size;
        if (layer.flagNumber === flagNumber && lastSize === canvas.width + canvas.height) return;
        layer.flagNumber = flagNumber;
        lastSize = canvas.width + canvas.height;
        ctx.clearRect(0, 0, width, height);
        list.forEach((item, index) => {
          const { longitude, latitude } = item;
          const center = mapService.lngLatToContainer([longitude, latitude]);
          center.x *= window.devicePixelRatio;
          center.y *= window.devicePixelRatio;
          const fillColor = bubbleColor[item[bubbleColorId]] ?? '#000';
          const fillWaveColor = waveColor[item[waveColorId]] ?? '#000';
          const onKey = index;
          const sizeKey = item.bubbleSizeId ?? '';
          let sizeNumber = bubbleSize ?? sizeObj[sizeKey];
          if (!sizeNumber) {
            sizeNumber = onGetCircle(max, maxCap, item, isWave, bubbleSizeId);
            sizeObj[sizeKey] = sizeNumber;
          }
          sizeNumber = fNumber(sizeNumber);
          if (isWave) {
            if (seepObj[onKey] == undefined) {
              seepObj[onKey] = Math.max(0.01, Number((Math.random() * 0.1).toFixed(2)));
            }
            radiusObj[onKey] = (radiusObj[onKey] ?? 0) + 0.02 + seepObj[onKey];
            if (radiusObj[onKey] > sizeNumber + fNumber(20)) {
              radiusObj[onKey] = sizeNumber;
            }
            const r = radiusObj[onKey];
            drawRing({
              ctx,
              color: fillWaveColor,
              x: center.x,
              y: center.y,
              radius: r,
              max: sizeNumber + fNumber(20),
            });
            if (r >= 5) {
              drawRing({
                ctx,
                color: fillWaveColor,
                x: center.x,
                y: center.y,
                radius: r - fNumber(5),
                max: sizeNumber + fNumber(15),
              });
            }
            drawCircle({
              ctx,
              color: fillColor,
              x: center.x,
              y: center.y,
              radius: sizeNumber,
              isPop: isWave,
            });
          } else {
            const isUp = isReduceObj[onKey] ?? true;
            radiusObj[onKey] = (radiusObj[onKey] ?? sizeNumber) + 0.04 * (isUp ? 1 : -1);
            const r = radiusObj[onKey];
            if (r > sizeNumber + fNumber(7)) {
              isReduceObj[onKey] = false;
            } else if (r < fNumber(5)) {
              isReduceObj[onKey] = true;
            }
            drawCircle({
              ctx,
              color: fillColor,
              x: center.x,
              y: center.y,
              radius: Math.max(fNumber(4), r * 0.5),
              waveSize: r,
              isPop: isWave,
            });
          }
        });
      },
    })
    .animate(true);

  const render = () => {
    if (layer.layerModel) {
      flagNumber++;
    }
    this.animationFrame = requestAnimationFrame(render);
  };
  render();
};
function fNumber(number) {
  return number * window.devicePixelRatio;
}

/**
 * 添加文字层
 * @param layerId  {String}  图层唯一标识
 * @param list {List}  数据
 * @param show {Boolean}  是否显示
 * @param selectMarkerList {*[]}   选择的数组
 * @param isIcon {Boolean}  是否是图标
 * @param markerConf  {Object} marker 文字弹框配置对象
 * @param markerConf.markerShowId  {String} 判断是否展示的显示字段
 * @param markerConf.boxShadowColorId  {String} 边框样式的颜色唯一值
 * @param markerConf.boxShadowColor  {Object} 边框样式的颜色显示对象
 * @param markerConf.markerContentKey  {String} 内容显示的属性
 * @param markerConf.lngKey  {String} 点的经度字段显示
 * @param markerConf.latKey  {String} 点的纬度字段显示
 *
 */
FudgeMap.prototype.addBubbleTextLayer = function ({
  layerId = 'markerTextLayer',
  list,
  show,
  selectMarkerList = [],
  isIcon,
  markerConf,
}) {
  const {
    markerShowId,
    boxShadowColor,
    boxShadowColorId,
    markerContentKey,
    lngKey,
    latKey,
  } = markerConf;
  this.removeBubbleTextLayer();
  let mLayer = this.onGetLayer(layerId, 'MarkerLayer', { isNotAdd: true });
  for (const item of list) {
    let showMarker = false;
    if (selectMarkerList.length === 0 && show) {
      showMarker = true;
    }
    if (
      !showMarker &&
      selectMarkerList.length > 0 &&
      selectMarkerList.includes(item[markerShowId])
    ) {
      showMarker = true;
    }
    const m = getMarker({
      data: item,
      obj: this.markerObj,
      show: showMarker,
      isIcon,
      markerShowId,
      markerContentKey,
      boxShadowColorId,
      boxShadowColor,
      lngKey,
      latKey,
    });
    if (m) {
      mLayer.addMarker(m);
    }
  }
  this.scene.addMarkerLayer(mLayer);
};

/**
 * 气泡事件层和icon显示层
 * @param layerId   图层唯一
 * @param list   数据
 * @param isIcon  是否显示icon
 * @param clickHandler  监听回调
 * @param eventList  监听事件列表
 * @param bubbleConf  同animationBubbleLayer一样  请查看animationBubbleLayer注释内容
 */
FudgeMap.prototype.bubbleEventLayer = function ({
  layerId = 'popEvent',
  list,
  isIcon,
  clickHandler,
  eventList,
  bubbleConf = {},
}) {
  const {
    bubbleColorId,
    bubbleColor = {},
    bubbleStaticIcon = {},
    bubbleStaticSize = 20,
  } = bubbleConf;
  this.resetLayerId(layerId);
  const pLayer = this.onGetLayer(layerId, 'PointLayer', {
    color: '#1a1d21',
    shapeField: 'circle',
  }).style({ opacity: 0.01 });
  if (isIcon && bubbleColorId) {
    pLayer
      .shape(`${bubbleColorId}`, (v) => {
        return bubbleStaticIcon[v] ?? '';
      })
      .size(bubbleStaticSize)
      .color(`${bubbleColorId}`, (v) => {
        return bubbleColor[v] ?? '#000';
      })
      .style({
        opacity: 1,
        fontFamily: 'iconfont',
        iconfont: true,
        textAllowOverlap: true,
      });
  }
  pLayer.setData(list, {
    parser: {
      type: 'json',
      x: 'longitude',
      y: 'latitude',
    },
  });
  if (!clickHandler || !eventList) return;
  eventList.forEach((eKey) => {
    pLayer.on(eKey, (e) => {
      clickHandler && clickHandler(eKey, e);
    });
  });
};

//更新气泡文字层信息
FudgeMap.prototype.updateBubbleTextLayer = function ({ showMarker, list = [] }) {
  Object.keys(this.markerObj ?? {}).forEach((keyVal) => {
    const item = this.markerObj[keyVal];
    if (item.getElement()?.style?.visibility) {
      let visibilityVal = 'hidden';
      if (list.length > 0 && list.includes(keyVal)) {
        visibilityVal = 'visible';
      }
      if (list.length == 0 && showMarker) {
        visibilityVal = 'visible';
      }
      item.getElement().style.visibility = visibilityVal;
    }
  });
};
//移除气泡文字层
FudgeMap.prototype.removeBubbleTextLayer = function () {
  const layerId = 'markerTextLayer';
  if (this.layerObj[layerId]) {
    this.markerObj = {};
    this.layerObj[layerId].clear();
    this.scene.removeMarkerLayer(this.layerObj[layerId]);
    this.layerObj[layerId] = null;
  }
};

const getMarker = ({
  data,
  obj,
  show,
  isIcon,
  markerShowId,
  markerContentKey,
  boxShadowColorId,
  boxShadowColor = {},
  lngKey = 'longitude',
  latKey = 'latitude',
}) => {
  if (!data[lngKey] || !data[latKey]) return;
  const markId = data[markerShowId];
  let el = obj[markId]?.getElement?.();
  if (el) {
    el.style.boxShadow = boxShadowColor[data[boxShadowColorId]] ?? '#000';
    el.style.visibility = show ? 'visible' : 'hidden';
    obj[markId]?.setElement(el);
    return obj[markId];
  } else {
    el = document.createElement('div');
    el.id = markId + '';
    el.textContent = data[markerContentKey] ?? '--';
    el.style.cssText = `padding:3px;font-size:12px;border-radius:5px;`;
    el.style.visibility = show ? 'visible' : 'hidden';
    el.style.boxShadow = boxShadowColor[data[boxShadowColorId]] ?? '#000';
  }
  const m = new Marker({
    element: el,
    anchor: 'top-left',
    offsets: isIcon ? [24, 30] : [15, 13],
  }).setLnglat({ lng: data[lngKey], lat: data[latKey] });
  obj[markId] = m;
  return m;
};

const onGetCircle = (max, maxCap, item, isPop, bubbleSizeId) => {
  let otherI = 0;
  if (item[bubbleSizeId] === maxCap) {
    otherI = 20;
  } else {
    otherI = _.divide(9, maxCap) * (item[bubbleSizeId] ?? 1);
  }
  if (isPop) {
    return Math.min(9, Math.max(5, Number(otherI.toFixed(2))));
  }
  return Math.min(
    9,
    Math.max(5, Number(otherI.toFixed(2)) + (otherI < 3 ? Math.random() * 3 + 0.5 : 0)),
  );
};

const numberAver = (list = [], bubbleSizeId, waveSizeId) => {
  const powerList = [];
  const capList = [];
  list.forEach((item) => {
    if (item[waveSizeId]) {
      powerList.push(item[waveSizeId]);
    }
    if (item[bubbleSizeId]) {
      capList.push(item[bubbleSizeId]);
    }
  });
  const max = _.max(powerList?.map((p) => Math.abs(p)));
  const maxCap = _.max(capList);
  return { max, maxCap };
};

function drawCircle({ ctx, x, y, radius, waveSize, color = 'rgba(255, 0, 0)', isPop }) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (!isPop) {
    ctx.strokeStyle = color.replace('rgb', 'rgba').replace(')', ',0.2)');
    ctx.lineWidth = waveSize ?? 15;
    ctx.stroke();
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRing({ ctx, x, y, radius, color = 'rgba(255, 0, 0, 1)', max = 1 }) {
  if (radius < 0) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = Math.max(1 - radius / max - 0.1, 0);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}
