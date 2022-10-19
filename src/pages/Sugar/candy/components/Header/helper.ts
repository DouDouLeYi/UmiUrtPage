import { downloadHandle, getCanvas } from '../../utils';
import { config } from '@/pages/Sugar/helper';
import { message } from 'antd';

export const arrowTypes = [
  '',
  'triangleSolid',
  'triangle',
  'diamondSolid',
  'diamond',
  'circleSolid',
  'circle',
  'line',
  'lineUp',
  'lineDown',
];
export const LOCK_TYPE = {
  LOCK: 10,
  UN_LOCK: 0,
};
export const lineNames = ['curve', 'polyline', 'line', 'mind'];
export const operationType = {
  downLoadJSON: 'downLoadJSON', //下载json
  importFile: 'importFile', //导入json
  addFile: 'addFile', //新增文件
  magnifier: 'magnifier', //放大镜
  map: 'map', //地图
  center: 'center', //居中
  fitView: 'fitView', //自适应
  plus: 'plus', //放大比例
  reduce: 'reduce', //缩小比例
  lock: 'lock', // 锁定
  startArrow: 'startArrow', //起点箭头
  endArrow: 'endArrow', //终点箭头
  drawingLineName: 'drawingLineName', //连线
  reset: 'reset', //重置
  importString: 'importString', //导入
  saveJson: 'saveJson', //返回json
  empty: 'empty', // 清空
  downLoadScaleJSON: 'downLoadScaleJSON', // 下载json
};
export function operation(name: string, otherPrams?: any) {
  const canvasTopology = getCanvas();
  const topologyData = config.onCacheData();
  const scale = topologyData?.scale || 1;
  switch (name) {
    case operationType.downLoadJSON:
      const data = topologyData || {};
      // @ts-ignore
      const name = (data?.name || 'data') + '.json';
      downloadHandle(new Blob([JSON.stringify(data)]), name);
      break;
    case operationType.downLoadScaleJSON:
      config?.topology?.scale(1);
      const dataforJson = topologyData || {};
      // @ts-ignore
      const nameSuffix = (data?.name || 'data') + '.json';
      downloadHandle(new Blob([JSON.stringify(dataforJson)]), nameSuffix);
      break;
    case operationType.importFile:
      if (otherPrams) {
        const file = (otherPrams as any).file.originFileObj;
        if (file) {
          const reader = new FileReader();
          reader.addEventListener('loadend', function () {
            try {
              config.isImport = true;
              config.topology?.delete(Object.values(config.topology?.store?.pens || {}), true);
              canvasTopology?.clear();
              canvasTopology?.translate(0, 0);
              config.onClearTopology();
              const res = JSON.parse(reader.result as string);
              setTimeout(() => {
                config.onInitTopologyData(res);
                config.isImport = false;
                config?.topology?.resize();
              }, 800);
            } catch {
              message.error('json解析格式有误');
            }
          });
          reader.readAsText(file);
        }
      }
      break;
    case operationType.addFile:
      config.isImport = true;
      config.topology?.delete(Object.values(config.topology?.store?.pens ?? []), true);
      canvasTopology?.clear();
      canvasTopology?.translate(0, 0);
      config.onClearTopology();
      config.rightForceUpdate();
      setTimeout(() => {
        config.isImport = false;
      }, 300);
      break;
    case operationType.magnifier:
      if (otherPrams) {
        canvasTopology?.showMagnifier();
      } else {
        canvasTopology?.hideMagnifier();
      }
      break;
    case operationType.map:
      if (otherPrams) {
        canvasTopology?.showMap();
      } else {
        canvasTopology?.hideMap();
      }
      break;
    case operationType.center:
      canvasTopology?.centerView();
      break;
    case operationType.fitView:
      canvasTopology?.fitView(true, 10);
      break;
    case operationType.plus:
      canvasTopology?.scale(scale + 0.2);
      break;
    case operationType.reduce:
      canvasTopology?.scale(scale - 0.2);
      break;
    case operationType.reset:
      canvasTopology?.scale(1);
      break;
    case operationType.lock:
      handleTopologyData({
        ...topologyData,
        //@ts-ignore
        locked: topologyData?.locked !== LOCK_TYPE.LOCK ? LOCK_TYPE.LOCK : LOCK_TYPE.UN_LOCK,
      });
      break;
    case operationType.startArrow:
      canvasTopology?.setOptions({ fromArrow: otherPrams });
      canvasTopology?.render(Infinity);
      break;
    case operationType.endArrow:
      canvasTopology?.setOptions({ toArrow: otherPrams });
      canvasTopology?.render(Infinity);
      break;
    case operationType.drawingLineName:
      canvasTopology?.setOptions({ drawingLineName: otherPrams });
      canvasTopology?.render(Infinity);
      break;
    case operationType.importString:
      if (otherPrams) {
        try {
          config.topology?.delete(Object.values(config.topology?.store?.pens || {}), true);
          canvasTopology?.clear();
          const res = JSON.parse(otherPrams);
          config.onInitTopologyData(res);
          setTimeout(() => {
            config?.topology?.resize();
          }, 500);
        } catch {
          message.error('json解析格式有误');
        }
      }
      break;
    case operationType.saveJson:
      const dataJson = config.onCacheData() ?? {};
      return JSON.stringify(dataJson);
    case operationType.empty:
      canvasTopology?.clear();
      break;
  }
}

const handleTopologyData = (obj: any) => {
  // const canvasTopology = getCanvas();
  // canvasTopology?.open(obj);
  config.onInitTopologyData(obj);
  setTimeout(() => {
    config?.topology?.resize();
  }, 500);
};
/**
 *
 * @param dataurl base64图片转file
 * @param filename
 * @returns
 */
export const dataURLtoFile = (dataurl, filename) => {
  const arr = dataurl.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = window.atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
};
