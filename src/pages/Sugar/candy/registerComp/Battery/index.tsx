// @ts-nocheck
import _ from 'lodash';
import type { Pen } from '@topology/core';
import { getFont } from '../helper';

export default function Battery(ctx: CanvasRenderingContext2D, pen: Pen): void {
  const { height = 30, width = 150, x, y, text } = pen;
  ctx.save();
  ctx.fillStyle = 'transparent';
  ctx.strokeRect(x, y, width, height); //绘制描边矩形
  ctx.fillRect(x, y, width, height); //绘制填充矩形
  ctx.stroke();
  ctx.restore();
  drawBg(ctx, pen); // 添加背景
  drawIcon(ctx, pen); //添加图标
}

function drawIcon(ctx: CanvasRenderingContext2D, pen: Pen) {
  const { x, y, width, height } = pen;
  ctx.save();
  ctx.shadowColor = '';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  const ex = x + width / 2;
  const ey = y + height / 2;

  const fontWeight = pen?.iconWeight ?? 'normal';
  const fontSize: number = pen?.fontSize ?? 18;
  const fontFamily = pen?.iconFamily ?? 'sugar';

  ctx.font = getFont({
    fontSize,
    fontWeight,
    fontFamily,
  });
  ctx.fillStyle = pen?.iconColor || pen?.textColor || '#808080';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // if (pen?.iconRotate) {
  //   ctx.translate(x + width / 2, y + height / 2);
  //   ctx.rotate((pen.iconRotate * Math.PI) / 180);
  //   ctx.translate(-(x + width / 2), -(y + height / 2));
  // }
  ctx.beginPath();
  ctx.fillText(String.fromCharCode(+`0xe650`), ex, ey);
  ctx.restore();
}

function drawBg(ctx: CanvasRenderingContext2D, pen: Pen) {
  const { x, y, width, height } = pen;

  ctx.shadowColor = '';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  const mx = x + width;
  const my = y + height;
  const sigeH = height / 10;
  const gapY = sigeH / 10; // 缝隙Y轴
  const gapX = width / 10; // 缝隙X轴
  const conut = 0;
  for (let i = conut; i < 5; i++) {
    ctx.save();
    ctx.fillStyle = 'green';
    // ctx.strokeRect(x + 5, my - sigeH * (i + 1) + 3, width - 10, sigeH - 6); //绘制描边矩形
    ctx.fillRect(x + gapX, my - sigeH * (i + 1) + gapY, width - gapX * 2, sigeH - gapY * 2); //绘制填充矩形
    // sigeH = sigeH + sigeH;
    ctx.stroke();
    ctx.restore();
  }
}
