import { eventSecondSelectCodeModal } from '../helper';
const SORT_LIST = [
  eventSecondSelectCodeModal.assetType,
  eventSecondSelectCodeModal.type,
  eventSecondSelectCodeModal.manageStatus,
];

const KEYS_TYPE = {
  assetType: 'thirdClass',
  manageStatus: 'eliminateStatus',
  type: 'workType',
  asset: 'assetNum',
};

const SHOW_NUMBER_TYPE = ['manageStatus'];

const onOptionDataList = (data = [], keys = [], isUnit = false) => {
  let dataObj = {};
  let array = SORT_LIST.filter((y) => keys.includes(y)).map((n) => {
    return {
      code: KEYS_TYPE[n],
      list: data
        .filter((f) => f.type === KEYS_TYPE[n])
        .map((m) => {
          if (m.code === 'all') {
            return {
              title: m.desc,
              nType: 'all',
              codeOrder: m.codeOrder,
              isNumber: SHOW_NUMBER_TYPE?.includes(n),
              parent: data.filter((q) => q.type == m.type && q.code !== 'all').map((d) => d.code),
            };
          }
          dataObj[m.code] = isUnit ? 0 : Number(m.count);
          return {
            title: m.desc,
            nType: m.code,
            codeOrder: m.codeOrder,
            isNumber: SHOW_NUMBER_TYPE?.includes(n),
          };
        }),
    };
  });
  return { array, dataObj };
};

export { onOptionDataList };
