// @ts-nocheck
import _ from 'lodash';
import type { Pen } from '@topology/core';

export default function DeviceInformation(ctx: CanvasRenderingContext2D, pen: Pen): void {
  const {
    height = 30,
    width = 180,
    x,
    y,
    data: { innerText, handelType, statusKey, defaultValue },
  } = pen;
  const fontSize = height * 0.41 > 15 ? 15 : height * 0.41;
  ctx.font = `${fontSize}px Microsoft YaHei`;
  ctx.fillStyle = innerText?.textColor ?? '#ffffff';
  const currentData = data[statusKey] ?? handelType?.[defaultValue];

  if (_.isEmpty(handelType)) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(innerText?.rightText ?? '事故总信息', x + width / 2, y + height / 2);
  } else {
    drawIcon(ctx, pen); //添加图标
    ctx.fillText(
      innerText?.rightText ?? '事故总信息',
      x + width - ctx.measureText(innerText?.rightText ?? '事故总信息').width,
      y + height / 2,
    );
  }
  ctx.strokeRect(x, y, width, height); //绘制描边矩形
}
function drawIcon(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, pen: Pen) {
  const { handelType, statusKey } = pen.data;
  const innerIcon = handelType?.[pen?.data?.[statusKey] || null];
  ctx.save();
  ctx.shadowColor = '';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  let x = pen.x + pen.width / 2;
  let y = pen.y + pen.height / 2;
  switch (innerIcon.iconAlign) {
    case 'top':
      y = pen.y;
      ctx.textBaseline = 'top';
      break;
    case 'bottom':
      y = pen.y + pen.height;
      ctx.textBaseline = 'bottom';
      break;
    case 'left':
      x = pen.x;
      break;
    case 'right':
      x = pen.x + pen.width;
      break;
    case 'left-top':
      x = pen.x;
      y = pen.y;
      ctx.textBaseline = 'top';
      break;
    case 'right-top':
      x = pen.x + pen.width;
      y = pen.y;
      ctx.textBaseline = 'top';
      break;
    case 'left-bottom':
      x = pen.x;
      y = pen.y + pen.height;
      ctx.textBaseline = 'bottom';
      break;
    case 'right-bottom':
      x = pen.x + pen.width;
      y = pen.y + pen.height;
      ctx.textBaseline = 'bottom';
      break;
    case 'center': {
      x = pen.x + pen.width / 2;
      y = pen.y + pen.height / 2;
      break;
    }
    default:
      x = pen.x;
      break;
  }

  const fontWeight = innerIcon.iconWeight;
  let fontSize: number = undefined;
  const fontFamily = innerIcon.iconFamily;
  if (innerIcon.iconSize > 0) {
    fontSize = innerIcon.iconSize;
  } else if (pen.width > pen.height) {
    fontSize = pen.height;
  } else {
    fontSize = pen.width;
  }
  fontSize = fontSize > 15 ? 15 : fontSize;
  ctx.font = getFont({
    fontSize,
    fontWeight,
    fontFamily,
  });
  ctx.fillStyle = innerIcon.iconColor || innerIcon.textColor || '#808080';
  if (innerIcon.iconRotate) {
    ctx.translate(pen.x + pen.width / 2, pen.y + pen.height / 2);
    ctx.rotate((innerIcon.iconRotate * Math.PI) / 180);
    ctx.translate(-(pen.x + pen.width / 2), -(pen.y + pen.height / 2));
  }
  ctx.beginPath();
  ctx.fillText(innerIcon.icon, x, y);
  ctx.restore();
}
function getFont({
  fontStyle = 'normal',
  textDecoration = 'normal',
  fontWeight = 'normal',
  fontSize = 12,
  fontFamily = 'Arial',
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
