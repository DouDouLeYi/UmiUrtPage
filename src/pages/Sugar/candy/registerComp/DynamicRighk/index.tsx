// @ts-nocheck
import _ from 'lodash';
import type { Pen } from '@topology/core';
import { config } from '@/pages/Sugar/helper';
import { getFont } from '../helper';

export default function DynamicRighk(ctx: CanvasRenderingContext2D, pen: Pen): void {
  const {
    height = 30,
    width = 150,
    x,
    y,
    data,
    data: { handelType, statusKey, defaultValue },
  } = pen;
  let currentData = handelType?.[defaultValue] ?? handelType.null;
  if (config.isMqtt) {
    currentData = data?.[statusKey] ?? handelType?.[defaultValue] ?? handelType.null;
  }
  ctx.save();
  ctx.shadowColor = '';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const ex = x + width / 2;
  const ey = y + height / 2;

  const fontWeight = pen?.iconWeight ?? 'normal';
  let fontSize: number = undefined;
  const fontFamily = currentData?.iconFamily;
  if (pen?.iconSize > 0) {
    fontSize = pen.iconSize;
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
  ctx.fillStyle = pen?.iconColor ?? '#808080';
  if (pen?.iconRotate) {
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate((pen.iconRotate * Math.PI) / 180);
    ctx.translate(-(x + width / 2), -(y + height / 2));
  }
  ctx.beginPath();
  ctx.fillText(currentData.icon, ex, ey);
  ctx.restore();
}
