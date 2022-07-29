import moment from 'moment';
import message from '#/components/Message';

export const uuid = (len, radix) => {
  let chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('');
  let uuid = [],
    i;
  let nRadix = radix || chars.length;

  if (len) {
    for (i = 0; i < len; i++) uuid[i] = chars[0 | (Math.random() * nRadix)];
  } else {
    let r;

    uuid[8] = uuid[13] = uuid[18] = uuid[23] = '-';
    uuid[14] = '4';

    for (i = 0; i < 36; i++) {
      if (!uuid[i]) {
        r = 0 | (Math.random() * 16);
        uuid[i] = chars[i == 19 ? (r & 0x3) | 0x8 : r];
      }
    }
  }

  return uuid.join('');
};

export const checkCountMessage = (obj = {}, filterObj = {}, sourceTag) => {
  let isTrue = false;
  const diffTime = moment(filterObj?.endTime).diff(filterObj?.startTime, 'day'),
    counts = obj?.deviceFilter?.[sourceTag]?.selectedPointKeys?.length
      ? (obj?.deviceFilter?.[sourceTag]?.selectedKeys?.length || 1) *
        (obj?.deviceFilter?.[sourceTag]?.selectedPointKeys?.length || 1)
      : obj?.deviceFilter?.[sourceTag]?.selectedKeys?.length;
  if (diffTime > moment().daysInMonth()) {
    message.info('查询时间范围最长一个月，请重新选择');
    isTrue = true;
  } else {
    if (diffTime < 7) {
      if (counts > 10) {
        message.info('已超出查询范围内最大的可查询测点数量，请重新选择');
        isTrue = true;
      }
    } else if (7 <= diffTime && diffTime < 15) {
      if (counts > 5) {
        message.info('已超出查询范围内最大的可查询测点数量，请重新选择');
        isTrue = true;
      }
    } else {
      if (counts > 2) {
        message.info('已超出查询范围内最大的可查询测点数量，请重新选择');
        isTrue = true;
      }
    }
  }
  return isTrue;
};
/**
 * 随机生成RGB颜色
 * @returns
 */
export const randomRgbColor = function () {
  let r = Math.floor(Math.random() * 256); //随机生成256以内r值
  let g = Math.floor(Math.random() * 256); //随机生成256以内g值
  let b = Math.floor(Math.random() * 256); //随机生成256以内b值
  let a = Math.random();
  return `rgba(${r},${g},${b})`; //返回rgb(r,g,b,a)格式颜色
};
