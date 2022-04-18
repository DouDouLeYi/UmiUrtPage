import _ from 'lodash';

export const calculatePoint = (values, x: number, y: number, pdata: object) => {
  // 分组
  const groupList = _.chunk(values?.stepId, values.colNum);
  const colList: any = [];
  const finalList: object[] = [];
  for (let index = 0; index < values?.colNum; index++) {
    colList.push([]);
  }
  groupList.forEach((itemlist) => {
    itemlist.forEach((item, index) => {
      colList[index].push(item);
    });
  });
  // 几列数据作处理
  colList.forEach((el, colNum) => {
    // 列
    // 计算点位 X， Y
    // X = x + 宽* 1 + 列间距* 1
    const X = x + colNum * (values.width + values.colSpacing);
    el.forEach((s, rowNum) => {
      const Y = y + rowNum * (values.height + values.rowSpacing);
      finalList.push({
        data: {
          ...s,
          justifyContent: values.justifyContent,
          isBorder: values.isBorder,
        },
        name: pdata?.name,
        id: s.pointId,
        width: values.width,
        height: values.height,
        x: X,
        y: Y,
        disableAnchor: true,
        disableInput: true,
        lineWidth: 0,
        attributeList: pdata?.preAttributeList,
      });
    });
  });
  return finalList;
};

export const calculatePointForList = (values, x: number, y: number, pdata: object) => {
  const finalList: object[] = [];
  values?.stepId.forEach((t, index) => {
    const Y = y + index * (values.height + values.rowSpacing);
    finalList.push({
      data: {
        ...t,
        justifyContent: values.justifyContent,
        isBorderBottom: values.isBorderBottom,
      },
      name: 'singleitem',
      id: t.pointId,
      width: values.width,
      height: values.height,
      disableAnchor: true,
      disableInput: true,
      lineWidth: 0,
      x,
      y: Y,
      attributeList: pdata?.preAttributeList,
    });
  });
  return finalList;
};
