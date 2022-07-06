// @ts-nocheck
import _ from 'lodash';
import type { Pen } from '@topology/core';

export default function Beeline(ctx: CanvasRenderingContext2D, pen: Pen): void {
  const { height = 30, width = 150, x, y, text } = pen;

  ctx.save();
  ctx.moveTo(x, y + height / 2);
  ctx.lineTo(x + width, y + height / 2);
  ctx.stroke();

  ctx.restore();
  // const fontSize = height * 0.45 > 15 ? 15 : height * 0.45;
  // -------------- 单位 -------------
  // ctx.save();
  // ctx.font = getFont({
  //   fontSize: pen?.fontSize ?? 15,
  //   fontWeight: pen?.fontWeight ?? 'normal',
  //   fontFamily: pen?.fontFamily ?? 'Microsoft',
  //   fontStyle: pen?.fontStyle ?? 'normal',
  // });
  // ctx.fillStyle = pen?.textColor ?? '#ffffff'; // 字体颜色
  // ctx.textAlign = pen.textAlign ?? 'center';
  // ctx.textBaseline = pen.textBaseline ?? 'middle';
  // ctx.fillText(text, x + width / 2, y + height / 2);
  // ctx.restore();
}
// function getFont({
//   fontStyle = 'normal',
//   textDecoration = 'normal',
//   fontWeight = 'normal',
//   fontSize = 15,
//   fontFamily = 'Microsoft',
//   lineHeight = 1, // TODO: lineHeight 默认值待测试
// }: {
//   fontStyle?: string;
//   textDecoration?: string;
//   fontWeight?: string;
//   fontSize?: number;
//   fontFamily?: string;
//   lineHeight?: number;
// } = {}) {
//   return `${fontStyle} ${textDecoration} ${fontWeight} ${fontSize}px/${lineHeight} ${fontFamily}`;
// }
