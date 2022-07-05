// @ts-nocheck
import _ from 'lodash';
import type { Pen } from '@topology/core';

export default function ProcessCircle(ctx: CanvasRenderingContext2D, pen: Pen) {
  const { height = 34, width = 34, x, y, data, handelType } = pen;
  const { value } = data;
  if (!_.isNumber(value)) {
    return drawV(ctx, x, y, width, height);
  }
  const currentData = handelType?.[value] ?? handelType.null;
  if (value < 100) {
    drawUndone(ctx, pen);
  } else {
    drawIcon(ctx, pen, currentData); //添加图标
  }
}

// 绘制未完成
const drawUndone = (ctx: CanvasRenderingContext2D, pen: Pen) => {
  const { height = 34, width = 34, x, y, iconColor, data } = pen;
  const { value } = data;
  /*填充百分比*/
  ctx.font = `${(1 / 3) * height}px Microsoft YaHei`;
  ctx.fillStyle = iconColor;
  if (value === 0) {
    ctx.fillStyle = 'gray';
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x + width / 2, y + height / 2);
  /*开始圆环*/
  const circleObj = {
    ctx: ctx,
    /*圆心*/
    x: x + width / 2,
    y: y + height / 2,
    /*半径*/
    radius: height / 2,
    /*环的宽度*/
    lineWidth: height / 7,
  };

  /*灰色的圆环*/
  /*开始的度数-从上一个结束的位置开始*/
  circleObj.startAngle = -0.5 * Math.PI;
  /*结束的度数*/
  circleObj.endAngle = -(Math.PI * ((((value / 100) * 360) / 90) * 0.5 + 0.5));
  circleObj.color = iconColor;
  if (value === 0) {
    circleObj.endAngle = -2.5 * Math.PI;
    circleObj.color = 'gray';
  }
  drawCircle(circleObj);
};

/*画曲线*/
function drawCircle(circleObj) {
  const ctx = circleObj.ctx;
  ctx.beginPath();
  ctx.arc(
    circleObj.x,
    circleObj.y,
    circleObj.radius,
    circleObj.startAngle,
    circleObj.endAngle,
    true,
  );
  //设定曲线粗细度
  ctx.lineWidth = circleObj.lineWidth;
  //给曲线着色
  ctx.strokeStyle = circleObj.color;
  //连接处样式
  ctx.lineCap = 'round';
  //给环着色
  ctx.stroke();
  ctx.closePath();
}

function drawV(ctx, x, y, width, height) {
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + width / 2, y + height / 2 + 20);
  ctx.lineTo(x + width - 20, y + height / 2 - 10);
  ctx.moveTo(x + width / 2, y + height / 2 + 20);
  ctx.lineTo(x + width / 2 - 20, y + height / 2);
  ctx.stroke();
}

function getFont({
  fontStyle = 'normal',
  textDecoration = 'normal',
  fontWeight = 'normal',
  fontSize = 15,
  fontFamily = 'Microsoft',
  lineHeight = 1, // TODO: lineHeight 默认值待测试
}: {
  fontStyle?: string;
  textDecoration?: string;
  fontWeight?: string;
  fontSize?: number;
  fontFamily?: string;
  lineHeight?: number;
} = {}) {
  return `${fontStyle} ${textDecoration} ${fontWeight} ${fontSize}px/${lineHeight} ${fontFamily}`;
}

function drawIcon(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  pen: Pen,
  currentData: {
    iconAlign: any;
    iconWeight: any;
    iconFamily: any;
    iconSize: number;
    iconColor: any;
    textColor: any;
    iconRotate: number;
    icon: any;
  },
) {
  const { x, y, width, height } = pen;
  ctx.save();
  ctx.shadowColor = '';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let ex = x + width / 2;
  let ey = y + height / 2;
  switch (pen?.iconAlign) {
    case 'top':
      ey = y;
      ctx.textBaseline = 'top';
      break;
    case 'bottom':
      ey = y + height;
      ctx.textBaseline = 'bottom';
      break;
    case 'left':
      ex = x;
      break;
    case 'right':
      ex = x + width;
      break;
    case 'left-top':
      ex = x;
      ey = y;
      ctx.textBaseline = 'top';
      break;
    case 'right-top':
      ex = x + width;
      ey = y;
      ctx.textBaseline = 'top';
      break;
    case 'left-bottom':
      ex = x;
      ey = y + height;
      ctx.textBaseline = 'bottom';
      break;
    case 'right-bottom':
      ex = x + width;
      ey = y + height;
      ctx.textBaseline = 'bottom';
      break;
    case 'center': {
      ex = x + width / 2;
      ey = y + height / 2;
      break;
    }
    default:
      ex = x + width / 2;
      ey = y + height / 2;
      break;
  }

  const fontWeight = pen?.iconWeight ?? 'normal';
  let fontSize: number = undefined;
  const fontFamily = currentData?.iconFamily ?? 'Microsoft';
  if (currentData?.iconSize > 0) {
    fontSize = currentData.iconSize;
  } else if (width > height) {
    fontSize = height;
  } else {
    fontSize = width;
  }
  ctx.font = getFont({
    fontSize,
    fontWeight,
    fontFamily,
  });
  ctx.fillStyle = pen?.iconColor || pen?.textColor || '#808080';
  if (pen?.iconRotate) {
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate((pen.iconRotate * Math.PI) / 180);
    ctx.translate(-(x + width / 2), -(y + height / 2));
  }
  ctx.beginPath();
  ctx.fillText(currentData.icon, ex, ey);
  ctx.restore();
}
