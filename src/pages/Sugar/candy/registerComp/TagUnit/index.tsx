// @ts-nocheck
import _ from 'lodash';
import type { Pen } from '@topology/core';

export default function TagUnit(ctx: CanvasRenderingContext2D, pen: Pen): void {
  const {
    height = 30,
    width = 180,
    x,
    y,
    data: { isBorder, isBorderBottom, value, unit, tagName_desc },
  } = pen;
  const colonText = '：';
  const fontSize = height * 0.45 > 15 ? 15 : height * 0.45;
  ctx.save();
  if (isBorderBottom) {
    ctx.moveTo(x, y + height);
    ctx.lineTo(x + width, y + height);
    ctx.stroke();
  }
  if (isBorder) {
    ctx.fillStyle = pen?.background ?? 'transparent'; // 背景色
    ctx.strokeRect(x, y, width, height); //绘制描边矩形
    ctx.fillRect(x, y, width, height); //绘制填充矩形
  }
  ctx.restore();
  // -------------- 点位名称 -------------
  ctx.save();
  ctx.font = getFont({
    fontSize: fontSize,
    fontWeight: pen?.fontWeight ?? 'normal',
    fontFamily: pen?.fontFamily ?? 'Microsoft',
    fontStyle: pen?.fontStyle ?? 'normal',
  });
  ctx.fillStyle = pen?.textColor ?? '#ffffff'; // 字体颜色
  ctx.textAlign = pen.textAlign ?? 'left';
  ctx.textBaseline = pen.textBaseline ?? 'middle';
  ctx.measureText(value).width;
  ctx.fillText(
    tagName_desc,
    x + width / 2 - ctx.measureText(tagName_desc).width - ctx.measureText(colonText).width,
    y + height / 2,
  );
  ctx.restore();
  // -------------- 冒号 -------------
  ctx.save();
  ctx.font = getFont({
    fontSize: fontSize,
    fontWeight: pen?.fontWeight ?? 'normal',
    fontFamily: pen?.fontFamily ?? 'Microsoft',
    fontStyle: pen?.fontStyle ?? 'normal',
  });
  ctx.fillStyle = pen?.textColor ?? '#ffffff'; // 字体颜色
  ctx.textAlign = pen.textAlign ?? 'center';
  ctx.textBaseline = pen.textBaseline ?? 'middle';
  ctx.fillText(colonText, x + width / 2, y + height / 2);
  ctx.restore();
  // -------------- 数值 -------------
  ctx.save();
  ctx.font = getFont({
    fontSize: fontSize,
    fontWeight: pen?.fontWeight ?? 'normal',
    fontFamily: pen?.fontFamily ?? 'Microsoft',
    fontStyle: pen?.fontStyle ?? 'normal',
  });
  ctx.fillStyle = pen?.textColor ?? '#ffffff'; // 字体颜色
  ctx.textAlign = pen.textAlign ?? 'center';
  ctx.textBaseline = pen.textBaseline ?? 'middle';
  ctx.fillText(value, x + width / 2 + ctx.measureText(colonText).width, y + height / 2);
  ctx.restore();
  // -------------- 单位 -------------
  ctx.save();
  ctx.font = getFont({
    fontSize: fontSize,
    fontWeight: pen?.fontWeight ?? 'normal',
    fontFamily: pen?.fontFamily ?? 'Microsoft',
    fontStyle: pen?.fontStyle ?? 'normal',
  });
  ctx.fillStyle = pen?.textColor ?? '#ffffff'; // 字体颜色
  ctx.textAlign = pen.textAlign ?? 'center';
  ctx.textBaseline = pen.textBaseline ?? 'middle';
  ctx.fillText(
    unit,
    x + width / 2 + ctx.measureText(colonText).width + ctx.measureText(value).width,
    y + height / 2,
  );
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
