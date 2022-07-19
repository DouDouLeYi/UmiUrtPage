// @ts-nocheck
import _ from 'lodash';
import type { Pen } from '@topology/core';
import { config } from '@/pages/Sugar/helper';

export default function DeviceInformation(ctx: CanvasRenderingContext2D, pen: Pen): void {
  const {
    height = 30,
    width = 180,
    x,
    y,
    data,
    data: {
      handelType,
      statusKey,
      defaultValue,
      hasIcon,
      isBorder,
      isBorderBottom,
      rightText,
      hasStyles,
    },
  } = pen;
  ctx.save();

  let currentData = handelType?.[defaultValue] ?? handelType.null;
  if (config.isMqtt) {
    currentData = data?.[statusKey] ?? handelType?.[defaultValue] ?? handelType.null;
  }
  if (hasStyles) {
    ctx.fillStyle = currentData?.background ?? 'transparent'; // 背景色
  } else {
    ctx.fillStyle = 'transparent';
  }
  if (isBorderBottom) {
    ctx.moveTo(x, y + height);
    ctx.lineTo(x + width, y + height);
    ctx.stroke();
  }
  if (isBorder) {
    ctx.strokeRect(x, y, width, height); //绘制描边矩形
    ctx.fillRect(x, y, width, height); //绘制填充矩形
  }
  ctx.restore();
  const fontSize = height * 0.45 > 15 ? 15 : height * 0.45;
  ctx.font = getFont({
    fontSize,
    fontWeight: pen?.fontWeight ?? 'normal',
    fontFamily: pen?.fontFamily ?? 'Microsoft',
  });
  const rightTextData = currentData?.rightText ?? rightText ?? '事故总信息';
  ctx.fillStyle = pen?.textColor ?? '#ffffff'; // 字体颜色
  ctx.save();
  if (hasIcon) {
    drawIcon(ctx, pen, currentData); //添加图标
    const maxWidth = ctx.measureText(rightTextData).width + ctx.measureText(currentData.icon).width;
    ctx.fillText(
      fittingString(ctx, rightTextData, maxWidth, width),
      x + width - ctx.measureText(rightTextData).width - 10,
      y + height / 2,
    );
  } else {
    ctx.textAlign = pen.textAlign ?? 'center';
    ctx.textBaseline = pen.textBaseline ?? 'middle';
    ctx.fillText(rightTextData, x + width / 2, y + height / 2);
  }
  ctx.restore();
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
  let ex = x + width / 2;
  let ey = y + height / 2;
  switch (currentData?.iconAlign) {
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

  const fontWeight = currentData?.iconWeight ?? 'normal';
  let fontSize: number = undefined;
  const fontFamily = currentData?.iconFamily ?? 'Microsoft';
  if (currentData?.iconSize > 0) {
    fontSize = currentData.iconSize;
  } else if (width > height) {
    fontSize = height;
  } else {
    fontSize = width;
  }
  fontSize = fontSize > 18 ? 18 : fontSize * 0.8;
  ctx.font = getFont({
    fontSize,
    fontWeight,
    fontFamily,
  });
  ctx.fillStyle = currentData?.iconColor || currentData?.textColor || '#808080';
  if (currentData?.iconRotate) {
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
