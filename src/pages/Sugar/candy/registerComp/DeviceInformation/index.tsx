// @ts-nocheck
import _ from 'lodash';
import type { Pen } from '@topology/core';

export default function DeviceInformation(ctx: CanvasRenderingContext2D, pen: Pen): void {
  const {
    height = 30,
    width = 180,
    x,
    y,
    data,
    data: { handelType, statusKey, defaultValue, hasIcon, isBorder, isBorderBottom },
  } = pen;
  const fontSize = height * 0.41 > 15 ? 15 : height * 0.41;
  ctx.font = `${fontSize}px Microsoft YaHei`;
  const currentData = data?.[statusKey] ?? handelType?.[defaultValue];
  const rightText = currentData?.rightText ?? data.rightText;
  ctx.fillStyle = pen?.textColor ?? '#ffffff';
  if (hasIcon) {
    drawIcon(ctx, pen, currentData); //添加图标
    const maxWidth =
      ctx.measureText(rightText ?? '事故总信息').width + ctx.measureText(currentData.icon).width;
    ctx.fillText(
      fittingString(ctx, rightText ?? '事故总信息', maxWidth, width),
      x + width - ctx.measureText(rightText ?? '事故总信息').width - 10,
      y + height / 2,
    );
  } else {
    ctx.textAlign = pen.textAlign ?? 'center';
    ctx.textBaseline = pen.textBaseline ?? 'middle';
    ctx.fillText(rightText ?? '事故总信息', x + width / 2, y + height / 2);
  }
  if (isBorder) ctx.strokeRect(x, y, width, height); //绘制描边矩形
  if (isBorderBottom) {
    ctx.moveTo(x, y + height);
    ctx.lineTo(x + width, y + height);
    ctx.stroke();
  }
}
function drawIcon(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  pen: Pen,
  currentData,
) {
  const { x, y, width, height } = pen;
  ctx.save();
  ctx.shadowColor = '';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  let ex = x + width / 2;
  let ey = y + height / 2;
  switch (currentData.iconAlign) {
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
      ex = x;
      break;
  }

  const fontWeight = currentData.iconWeight;
  let fontSize: number = undefined;
  const fontFamily = currentData.iconFamily;
  if (currentData.iconSize > 0) {
    fontSize = currentData.iconSize;
  } else if (width > height) {
    fontSize = height;
  } else {
    fontSize = width;
  }
  fontSize = fontSize > 20 ? 20 : fontSize;
  ctx.font = getFont({
    fontSize,
    fontWeight,
    fontFamily,
  });
  ctx.fillStyle = currentData.iconColor || currentData.textColor || '#808080';
  if (currentData.iconRotate) {
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate((currentData.iconRotate * Math.PI) / 180);
    ctx.translate(-(x + width / 2), -(y + height / 2));
  }
  ctx.beginPath();
  ctx.fillText(currentData.icon, ex + 10, ey);
  ctx.restore();
}
function getFont({
  fontStyle = 'normal',
  textDecoration = 'normal',
  fontWeight = 'normal',
  fontSize = 20,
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
//canvas单行文本自动省略
function fittingString(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  width: number,
) {
  let strWidth = ctx.measureText(text).width;
  let str = text;
  const ellipsis = '…';
  const ellipsisWidth = ctx.measureText(ellipsis).width;
  if (maxWidth < width) {
    return str;
  } else {
    let len = str.length;
    while (strWidth >= maxWidth - ellipsisWidth && len-- > 0) {
      str = str.slice(0, len);
      strWidth = ctx.measureText(str).width;
    }
    return str + ellipsis;
  }
}
