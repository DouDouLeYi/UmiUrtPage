import { config } from '@/pages/Sugar/helper';

export const onPasteHandle = (pens, flagF = false) => {
  let flag = false;
  let array = [];
  pens.forEach((m) => {
    if (m.name !== 'processCircle') {
      let omList = [];
      let obj = {};
      let tObj = {};
      ['ex', 'ey', 'x', 'y'].forEach((j) => {
        tObj[j] = (m[j] ?? 0) + (!flagF ? 10 : 0);
      });
      ['pid', 'sid', 'relId', 'rid'].forEach((k) => {
        if (m?.data?.[k]) {
          flag = true;
          if (m?.data?.[k].includes('undefined')) {
            omList.push(k);
          } else {
            obj[k] = `a${m?.data?.[k]}`;
          }
        }
      });
      array.push({
        ..._.omit(m, ['did', 'id']),
        ...tObj,
        data: {
          ..._.omit(m.data ?? {}, omList),
          ...obj,
        },
      });
    }
  });
  if (flag && array.length > 0) {
    config.topology?.addPens(array);
    setTimeout(() => {
      config.topology?.active(array);
    }, 10);
    return false;
  }
  return true;
};
