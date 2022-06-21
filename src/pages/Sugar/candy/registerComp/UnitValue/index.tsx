// @ts-nocheck
import _ from 'lodash';
import type { Pen } from '@topology/core';

export default function UnitValue(ctx: CanvasRenderingContext2D, pen: Pen): void {
  const {
    height = 30,
    width = 150,
    x,
    y,
    data,
    data: {
      handelType,
      statusKey,
      defaultValue,
      isBorder,
      isBorderBottom,
      hasStyles,
      value,
      unit,
      isColon,
      isAlignLeft,
      isValueLeft,
    },
  } = pen;
  const colonText = '：';
  const unitText = isValueLeft ? value : unit;
  const valuetText = isValueLeft ? unit : value;
  ctx.save();
  const currentData = data?.[statusKey] ?? handelType?.[defaultValue];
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
  // const fontSize = height * 0.45 > 15 ? 15 : height * 0.45;
  // -------------- 单位 -------------
  ctx.save();
  ctx.font = getFont({
    fontSize: pen?.fontSize ?? 15,
    fontWeight: pen?.fontWeight ?? 'normal',
    fontFamily: pen?.fontFamily ?? 'Microsoft',
    fontStyle: pen?.fontStyle ?? 'normal',
  });
  ctx.fillStyle = pen?.textColor ?? '#ffffff'; // 字体颜色
  // ctx.textAlign = pen.textAlign ?? 'center';
  ctx.textBaseline = pen.textBaseline ?? 'middle';
  ctx.fillText(unitText, x, y + height / 2);
  ctx.restore();
  // -------------- 冒号 -------------
  if (isColon) {
    // ctx.textAlign = pen.textAlign ?? 'center';
    ctx.save();
    ctx.font = getFont({
      fontSize: pen?.fontSize ?? 15,
      fontWeight: pen?.fontWeight ?? 'normal',
      fontFamily: pen?.fontFamily ?? 'Microsoft',
      fontStyle: pen?.fontStyle ?? 'normal',
    });
    ctx.fillStyle = pen?.textColor ?? '#ffffff'; // 字体颜色
    ctx.textAlign = pen.textAlign ?? 'right';
    ctx.textBaseline = pen.textBaseline ?? 'middle';
    ctx.fillText(
      colonText,
      x + ctx.measureText(unitText).width + ctx.measureText(colonText).width,
      y + height / 2,
    );
    ctx.restore();
  }
  // -------------- 数值 -------------
  ctx.save();
  ctx.font = getFont({
    fontSize: pen?.fontSize ?? 15,
    fontWeight: pen?.fontWeight ?? 'normal',
    fontFamily: pen?.fontFamily ?? 'Microsoft',
    fontStyle: pen?.fontStyle ?? 'normal',
  });
  ctx.fillStyle = pen?.textColor ?? '#ffffff'; // 字体颜色
  // ctx.textAlign = pen.textAlign ?? 'center';
  ctx.textBaseline = pen.textBaseline ?? 'middle';
  if (isAlignLeft) {
    ctx.fillText(
      valuetText,
      x + ctx.measureText(unitText).width + ctx.measureText(colonText).width,
      y + height / 2,
    );
  } else {
    ctx.fillText(valuetText, x + width - ctx.measureText(valuetText).width, y + height / 2);
  }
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
