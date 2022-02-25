import { config } from '@/layouts/SugarLayout';

/**
 * @export  获取全局的canvas对象
 * @class getCanvas
 */
export function getCanvas() {
  return config.getTopology();
}

export function getContainer() {
  const container = document.querySelector('#topology-canvas');
  return container;
}
export const downloadHandle = (blob: any, fileName = 'data.json') => {
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.download = fileName;
  //此写法兼容可火狐浏览器
  document.body.appendChild(link);
  const evt = document.createEvent('MouseEvents');
  evt.initEvent('click', false, false);
  link.dispatchEvent(evt);
  document.body.removeChild(link);
};
