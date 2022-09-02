import request from '#/utils/request';
import { isMain, isTRSingle } from '#/utils/utils';
import { getAuthorization } from '#/utils/authority';
import { getDvaApp } from 'umi';
import _ from 'lodash';

async function strongProps(obj) {
  let token = '';
  if (isTRSingle() || isMain()) {
    token = await getAuthorization();
  } else {
    token = getDvaApp()?._store?.getState()?.global?.configure?.token || '';
  }
  if (token.length > 0) return { ...obj, 'login-token': token };
  return obj;
}

export async function getData(params) {
  let headers = await strongProps(params);
  let res = await request('/java_energy_storage_monitoring_platform', {
    method: 'POST',
    headers,
  });
  const isOk = _.isObject(res);
  return {
    message: isOk ? '请求正常' : '',
    result: 'OK',
    statusCode: isOk ? '1000' : '1005',
    data: isOk ? res : {},
  };
}
