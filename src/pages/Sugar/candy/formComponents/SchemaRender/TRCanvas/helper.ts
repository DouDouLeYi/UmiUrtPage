import { config } from '@/layouts/SugarLayout';
import type UserConfig from '@/pages/Sugar/config';

const LOCK_TYPE = {
  LOCK: 10,
  UN_LOCK: 0,
};

export const operationType = {
  center: 'center', //居中
  fitView: 'fitView', //自适应
  plus: 'plus', //放大比例
  reduce: 'reduce', //缩小比例
  lock: 'lock', // 锁定
  reset: 'reset', //重置
};

export function operation(name: string, config: UserConfig) {
  const canvasTopology = config.getTopology();
  const topologyData = config.onCacheData();
  const scale = topologyData?.scale || 1;
  switch (name) {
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
