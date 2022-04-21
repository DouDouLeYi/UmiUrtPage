import _ from 'lodash';

/**
 *
 * @param values form表单数据
 * @param x 拖拽点位X
 * @param y 拖拽点位Y
 * @param pdata
 * @returns
 */
export const calculatePoint = (values, x: number, y: number, pdata: object) => {
  // 分组
  const groupList = _.chunk(values?.stepId, values?.colNum || 1);
  const colList: any = [];
  const finalList: object[] = [];
  // 不能使用 lodash fill方法创造空数组
  for (let index = 0; index < (values?.colNum || 1); index++) {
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
    const X = x + colNum * (values.width + values.colSpacing || 0);
    el.forEach((s, rowNum) => {
      const Y = y + rowNum * (values.height + values.rowSpacing);
      finalList.push({
        data: {
          ...s,
          justifyContent: values.justifyContent,
          isBorder: values.isBorder,
          isBorderBottom: values.isBorderBottom,
        },
        name: 'singleitem',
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
