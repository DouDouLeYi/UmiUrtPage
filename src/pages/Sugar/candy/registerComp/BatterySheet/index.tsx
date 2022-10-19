// @ts-nocheck
import type { Pen } from '@topology/core';
import { getFont } from '../helper';

export default function BatterySheet(ctx: CanvasRenderingContext2D, pen: Pen): void {
  const { height = 30, width = 150, x, y } = pen;
  ctx.save();
  ctx.fillStyle = 'transparent';
  ctx.strokeRect(x, y, width, height); //绘制描边矩形
  // ctx.strokeStyle = '#4E5154';
  ctx.fillRect(x, y, width, height); //绘制填充矩形
  ctx.stroke();
  ctx.restore();
  drawSheet(ctx, pen); //添加图标
}

function drawSheet(ctx: CanvasRenderingContext2D, pen: Pen) {
  const { x, y, width, height, data } = pen;
  ctx.save();
  ctx.shadowColor = '';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  const fontWeight = pen?.iconWeight ?? 'normal';
  const fontSize: number = pen?.fontSize ?? 18;
  const fontFamily = pen?.iconFamily ?? 'sugar';

  ctx.font = getFont({
    fontSize,
    fontWeight,
    fontFamily,
  });
  ctx.fillStyle = pen?.iconColor || '#383C3E'; // 表格前两行背景色
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const arr = [
    ['', '正', '反'],
    ['总', 10260.366, 10260.366],
    ['尖', 10260.366, 10260.366],
    ['峰', 10260.366, 10260.366],
    ['平', 10260.366, 10260.366],
    ['谷', 10260.366, 10260.366],
  ];

  ctx.beginPath();

  const calcH = height / 7;
  const calcW = width / 3;

  // ctx.font = '15px 黑体';
  ctx.fillRect(x, y, width, calcH * 2); //绘制填充矩形
  // ctx.fillStyle = '#383C3E';
  ctx.restore();
  // 画矩形
  ctx.save();

  // 行
  for (let i = 1; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + calcH * i); // 起点
    ctx.lineTo(x + width, y + calcH * i); // 经过点
    ctx.closePath(); //结束绘制线条，不是必须的
    // ctx.strokeStyle = '#4E5154';
    ctx.stroke();
  }
  // 列
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + calcW * i, y + calcH); // 起点
    ctx.lineTo(x + calcW * i, y + height); // 经过点
    ctx.closePath(); //结束绘制线条，不是必须的
    // ctx.strokeStyle = '#4E5154';
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = getFont({
    fontSize: calcH * 0.35,
  });
  // 表头
  ctx.fillStyle = pen?.textColor || '#ffffff';
  ctx.fillText(data?.title ?? '', x + width / 2, y + calcH / 2);
  // const fontSizes = calcH * 0.3 > 16 ? 16 : calcH * 0.3;
  ctx.restore();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSizes = calcH * 0.3;
  arr.forEach((item, i) => {
    item.forEach((v, _i) => {
      ctx.fillText(v, x + calcW * _i + calcW / 2, y + calcH * (i + 1) + calcH / 2);
      ctx.fillStyle = pen?.textColor || '#ffffff';
      ctx.font = getFont({
        fontSize: fontSizes,
      });
    });
  });

  ctx.restore();
}
