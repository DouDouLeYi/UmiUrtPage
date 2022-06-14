import DQHttp from 'umi-request';
import moment from 'moment';
import request, { cacheRequest } from '#/utils/request';

const { NODE_ENV } = process.env;
const OVER_TIME = NODE_ENV === 'development' ? 60 : 10;
export async function getWeather(params) {
  return new Promise(async (resolve) => {
    const loc = params.location || '';
    if (loc?.length < 1) return resolve({ code: 400 });
    let locCache = {};
    if (loc.length > 0) {
      try {
        locCache = JSON.parse(localStorage.getItem(loc) || '');
      } catch (e) {
        locCache = {};
      }
    }
    let lastTime = moment(locCache.lastTime || 0);
    let dTime = lastTime.isValid() ? moment().diff(lastTime, 'minutes') : 61;
    if (dTime > OVER_TIME) {
      let res = await DQHttp.get('https://api.qweather.com/v7/weather/now', {
        params: { ...params, key: 'd9984d12beff4c03b81e5e425d65e782' },
      });
      if (res?.code === '200') {
        if (loc.length > 0) {
          try {
            localStorage.setItem(loc, JSON.stringify({ ...res, lastTime: moment().valueOf() }));
          } catch (e) {
            // console.log('缓存失败');
          }
        }
        return resolve(res);
      }
      return resolve({ code: 400 });
    }
    return resolve(locCache);
  });
}

//获取布局数据
export async function getBackstageWeather(params) {
  return cacheRequest(
    '/power/weather/listWeatherWithDeptByIds',
    {
      method: 'POST',
      data: params,
      ttl: 9000000,
    },
    {
      diffParams: true,
    },
  );
}
