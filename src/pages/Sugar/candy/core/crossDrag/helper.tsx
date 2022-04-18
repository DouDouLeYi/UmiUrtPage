import _ from 'lodash';

export const calculatePoint = (values, x: number, y: number, name: string) => {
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
          ...values, // 组件属性
          ...s,
        },
        name,
        id: s.pointId,
        width: values.width,
        height: values.height,
        x: X,
        y: Y,
        disableAnchor: true,
        disableInput: true,
        lineWidth: 0,
      });
    });
  });
  return finalList;
};
