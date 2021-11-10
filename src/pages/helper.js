import { mqttCentre } from '#/utils/mqttCentre.js';

export const clientMqtt = (obj = {}) => {
  /**
   * @param side { string } 端类型
   * @param value { string } topic
   */
  const { list = [], callBack, prefix = 'power', deptNum = '', deptId = '' } = obj;
  list.forEach(t => {
    let topic = '';
    switch (t?.mqttType) {
      case 'power':
        topic = deptId || '';
        break;
      case 'centralized':
        topic = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}${deptNum ? '/' : ''}${deptNum ||
          ''}${t?.value || ''}`;
        break;
      case 'photovoltaic':
        topic = `${env || ''}${t?.side ? '/' : ''}${t?.side || ''}${t?.value || ''}`;
        break;
      default:
        break;
    }
    mqttCentre.subscribe(`${prefix}${t?.key}`, topic, callBack);
  });
  console.log(mqttCentre);
};
export const clearMqtt = (obj = {}) => {
  const { list = [], prefix = 'power' } = obj;
  list.forEach(n => {
    mqttCentre.unsubscribe(`${prefix}${n?.key}`);
  });
};
