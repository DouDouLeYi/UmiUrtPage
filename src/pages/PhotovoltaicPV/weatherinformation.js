import _ from 'lodash';
import { getWeather } from '@/services/centralized';

const key = 'd9984d12beff4c03b81e5e425d65e782';

class weatherInformation {
  constructor() {
    this.weatherInformationList = new window.Map();
    this.time = null;

    this.onInit();
  }

  // 卸载
  destory() {
    clearInterval(this.time);
    this.time = null;
    this.weatherInformationList = new window.Map();
  }

  async onInit() {
    this.time = setInterval(() => {
      const weatherInformationIdList = [...(this.weatherInformationList.values() || [])];
      _.map(weatherInformationIdList || [], _w => {
        this.getWeatherData(_w || {});
      });
    }, 300000);
  }
}

weatherInformation.getInstance = (function() {
  let instance;
  return function() {
    instance = instance ? instance : new weatherInformation();
    return instance;
  };
})();

// websocket接收数据的处理
weatherInformation.prototype.getWeatherData = async function(info = {}, callback = null) {
  const location = `${info.longitude},${info.latitude}`;
  const res = await getWeather({ location, key }); //天气信息请求
  if (res && res.code === '200') {
    this.weatherInformationList.set(info?.deptNum, {
      ...(res?.now || {}),
      deptNum: info?.deptNum || '',
      longitude: info?.longitude || '',
      latitude: info?.latitude || '',
    });
  }
  callback &&
    callback({
      ...(res?.now || {}),
      deptNum: info?.deptNum || '',
      longitude: info?.longitude || '',
      latitude: info?.latitude || '',
    });
};

export const weather = weatherInformation.getInstance();
