import { downloadHandle, getCanvas } from '../../utils';
import { config } from '@/layouts/SugarLayout';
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
};
export function operation(name: string, otherPrams?: any) {
  const canvasTopology = getCanvas();
  const topologyData = config.onCacheData();
  const scale = topologyData?.scale || 1;
  console.log('otherPrams', otherPrams);
  switch (name) {
    case operationType.downLoadJSON:
      const data = topologyData || {};
      // @ts-ignore
      const name = (data?.name || 'data') + '.json';
      downloadHandle(new Blob([JSON.stringify(data)]), name);
      break;
    case operationType.importFile:
      console.log('importFile', otherPrams?.file?.status);
      if ((otherPrams as any).file.status === 'done') {
        console.log('otherPrams if');
        const file = (otherPrams as any).file.originFileObj;
        console.log('文件file', file);
        if (file) {
          const reader = new FileReader();
          reader.addEventListener('loadend', function () {
            try {
              const res = JSON.parse(reader.result as string);
              console.log('数据', res);
              canvasTopology?.clear();
              config.onInitTopologyData(res);
            } catch {
              console.log('数据错误');
              message.error('json解析格式有误');
            }
          });
          reader.readAsText(file);
        }
      }
      break;
    case operationType.addFile:
      canvasTopology?.clear();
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
      canvasTopology?.fitView();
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
  }
}

const handleTopologyData = (obj: any) => {
  const canvasTopology = getCanvas();
  canvasTopology?.open(obj);
};
