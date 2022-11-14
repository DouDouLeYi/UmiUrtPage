export interface batteryType {
  status: '放电' | '充电' | '非充非放';
  value: string | string;
}

export const BATTERY_TYPE = {
  放电: {
    color: 'transparent',
    batteryColor: ' #30d485',
    lineAnimateType: 1, // 动画类型：默认 - 水流； 1 - 虚线段；2 - 圆点
    animateColor: '#30d485', // 动画类型：默认 - 水流； 1 - 虚线段；2 - 圆点
    animateLineDash: [5, 5],
    animateReverse: true, // 正向
    autoPlay: true,
    linear: true,
    keepAnimateState: true,
  },
  充电: {
    color: 'transparent',
    batteryColor: '#fa752b',
    lineAnimateType: 1, // 动画类型：默认 - 水流； 1 - 虚线段；2 - 圆点
    animateColor: '#fa752b', // 动画类型：默认 - 水流； 1 - 虚线段；2 - 圆点
    animateLineDash: [5, 5],
    animateReverse: false, // 正向
    autoPlay: true,
    linear: true,
    keepAnimateState: true,
  },
  非充非放: {
    color: '#ffffff',
    batteryColor: ' #ffffff',
    autoPlay: false,
    linear: false,
    keepAnimateState: false,
    lineDash: [5, 5],
  },
};
export const BATTERY_TYPE_DEV = {
  放电: {
    statusColor: '#30d485',
    backgroundColor: '#30d485',
    border: '1px solid #30d485',
    statusBorder: '2px solid #30d485',
  },
  充电: {
    statusColor: '#fa752b',
    backgroundColor: 'transparent',
    border: '1px solid #fa752b',
    statusBorder: '2px solid #fa752b',
  },
  非充非放: {
    statusColor: '#ffffff',
    backgroundColor: '#ffffff',
    border: '1px solid #ffffff',
    statusBorder: '2px solid #ffffff',
  },
};
