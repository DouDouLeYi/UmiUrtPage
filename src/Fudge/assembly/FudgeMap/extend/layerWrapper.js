import { PointLayer, PolygonLayer, LineLayer, CanvasLayer, MarkerLayer } from '@antv/l7';

export const onInitDefaultLayer = (type = '', otherConfig = {}) => {
  const {
    size,
    shapeField,
    shapeValue,
    color,
    activeColor,
    style = {},
    initObj = {},
    colorRender,
  } = otherConfig;
  if (type === 'AreaPolygonLayer') {
    return new PolygonLayer(initObj)
      .shape(shapeField ?? 'fill')
      .source([])
      .color(color ?? '#003358')
      .style({
        ...style,
      });
  }
  if (type === 'PolygonLayer') {
    return new PolygonLayer(initObj)
      .size(size ?? 200000)
      .shape(shapeField ?? 'extrude')
      .source([])
      .color(color ?? '#003358')
      .style({
        heightfixed: true,
        pickLight: true,
        raisingHeight: 200000,
        sourceColor: '#0DCCFF',
        targetColor: '#0DCCFF',
        opacity: 0.8,
        ...style,
      });
  }
  if (type === 'PointLayer') {
    return new PointLayer(initObj)
      .source([])
      .shape(shapeField ?? 'name', shapeValue)
      .size(size ?? 12)
      .color(color ?? '#ffffff66', colorRender)
      .style({
        textAnchor: 'center', // 文本相对锚点的位置 center|left|right|top|bottom|top-left
        spacing: 2, // 字符间距
        padding: [1, 1], // 文本包围盒 padding [水平，垂直]，影响碰撞检测结果，避免相邻文本靠的太近
        ...style,
      });
  }
  if (type === 'LineLayer') {
    return new LineLayer(initObj)
      .source([])
      .shape(shapeField ?? 'line')
      .color(color ?? '#0DCCFF')
      .size(size ?? 1)
      .style({
        raisingHeight: 200000,
        ...style,
      });
  }
  if (type === 'CanvasLayer') {
    return new CanvasLayer({});
  }
  if (type === 'MarkerLayer') {
    return new MarkerLayer({});
  }
};
