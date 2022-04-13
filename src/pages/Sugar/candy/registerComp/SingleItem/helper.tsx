import _ from 'lodash';

// 数据字典读取
const Dic_Col = [
  {
    name: '文本',
    value: 'text',
  },
  {
    name: '状态',
    value: 'status',
  },
  // {
  //   name: '点位ID',
  //   value: 'pointId',
  // },
];
const listToObj: any = _.keyBy(Dic_Col, 'value');
Dic_Col.forEach((item) => {
  listToObj[item.value] = {
    title: item.name,
    dataIndex: item.value,
    ellipsis: true,
  };
});
export const assetsColObj = listToObj;

export function filterEmptyFileds(filedsValue: any) {
  if (!filedsValue) {
    throw new Error('请传入表单数据！');
  } else {
    const serchObj = {};
    Object.keys(filedsValue).forEach((key) => {
      if (key && filedsValue[key]) {
        serchObj[key] = filedsValue[key];
      } else if (filedsValue[key] === false) {
        serchObj[key] = filedsValue[key];
      }
    });
    return serchObj;
  }
}

/**
 * @description 随机 uuid
 * @author LC@1981824361
 * @date 2021-11-20
 * @export
 * @returns
 */
export function guid() {
  return 'xxxx-xxxx-xxxx-xxxx-xxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const CONFIG_TABLE_COLUMN = () => {
  const colList = Object.keys(assetsColObj).map((a, index) => {
    return {
      title: assetsColObj[a]?.title,
      dataIndex: assetsColObj[a]?.dataIndex,
      tip: true,
      width: 20,
    };
  });
  return colList;
};

// 默认数据
export const sameMockData = () => {
  const obj: any = {};
  CONFIG_TABLE_COLUMN().forEach((b) => {
    obj[b.dataIndex] = '同上';
    if (b.dataIndex === 'pointId') {
      obj[b.dataIndex] = '';
    }
  });
  return obj;
};

export const mapKeyValue = () => {
  return _.map(sameMockData(), function (value, prop) {
    return { prop, value };
  });
};

export function checkIsRepeat(list, checkKey) {
  const uniqList = _.unionBy(list, checkKey);
  if (uniqList.length !== list.length) {
    return true;
  }
  return false;
}
