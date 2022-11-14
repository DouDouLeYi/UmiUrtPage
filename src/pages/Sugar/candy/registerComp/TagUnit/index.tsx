// @ts-nocheck
import _ from 'lodash';
import type { Pen } from '@topology/core';
import { getFont, numberMultiplication, handlePrecision } from '../helper';

export default function TagUnit(ctx: CanvasRenderingContext2D, pen: Pen): void {
  const {
    height = 30,
    width = 180,
    x,
    y,
    data: {
      borderLayout,
      value,
      unit,
      multiplier,
      tagName_desc,
      justifyType,
      chooseLayout,
      staticText,
      isStaticText = true,
      precision,
    },
  } = pen;
  const colonText = ' : ';
  const colonWidth = ctx.measureText(colonText).width;
  const fontSize = height * 0.45 > 16 ? 16 : height * 0.45;

  const multiplierValue = handlePrecision(
    numberMultiplication(value, multiplier) ?? value,
    precision,
  );

  // ------------------- 边框 ---------------------------
  ctx.save();
  switch (borderLayout) {
    case 'bottomBordor':
      ctx.moveTo(x, y + height);
      ctx.lineTo(x + width, y + height);
      ctx.stroke();
      break;
    case 'topBordor':
      ctx.moveTo(x, y);
      ctx.lineTo(x + width, y);
      ctx.stroke();
      break;
    case 'bordor':
      ctx.fillStyle = pen?.background ?? 'transparent'; // 背景色
      ctx.strokeRect(x, y, width, height); //绘制描边矩形
      ctx.fillRect(x, y, width, height); //绘制填充矩形
      break;
    default:
      break;
  }
  ctx.restore();
  switch (chooseLayout) {
    case 'tag_:_value_unit':
    case undefined:
      let tagName_text = staticText || tagName_desc;
      let jType = justifyType;
      if (!isStaticText) {
        jType = 'start';
        tagName_text = '';
      }
      // -------------- 点位名称 -------------
      ctx.save();
      commonSettings(ctx, pen, fontSize);
      ctx.textAlign = 'left';
      // ctx.textBaseline = pen.textBaseline ?? 'middle';
      switch (jType) {
        case undefined:
        case 'center':
          ctx.fillText(
            tagName_text,
            x + width / 2 - ctx.measureText(tagName_text).width - colonWidth,
            y + height / 2,
          );
          break;
        case 'start':
        case 'space-between':
          ctx.fillText(tagName_text, x, y + height / 2);
          break;
      }
      ctx.restore();
      if (tagName_text.length > 0) {
        // -------------- 冒号 -------------
        ctx.save();
        commonSettings(ctx, pen, fontSize);
        ctx.textAlign = 'left';
        switch (jType) {
          case 'center':
          case 'space-between':
          case undefined:
            ctx.fillText(colonText, x + width / 2 - colonWidth / 2, y + height / 2);
            break;
          case 'start':
            ctx.fillText(colonText, x + ctx.measureText(tagName_text).width, y + height / 2);
            break;
        }
        ctx.restore();
      }
      // -------------- 数值 -------------
      ctx.save();
      commonSettings(ctx, pen, fontSize);
      switch (jType) {
        case 'center':
        case undefined:
          ctx.fillText(multiplierValue, x + width / 2 + colonWidth, y + height / 2);
          break;
        case 'start':
          ctx.fillText(
            multiplierValue,
            x + ctx.measureText(tagName_text).width + colonWidth,
            y + height / 2,
          );
          break;
        case 'space-between':
          ctx.fillText(
            multiplierValue,
            x + width - ctx.measureText(unit).width - ctx.measureText(multiplierValue).width - 1,
            y + height / 2,
          );
          break;
      }
      ctx.restore();
      // -------------- 单位 -------------
      ctx.save();
      commonSettings(ctx, pen, fontSize);
      switch (jType) {
        case 'center':
        case undefined:
          ctx.fillText(
            unit,
            x + width / 2 + colonWidth + ctx.measureText(multiplierValue).width + 1,
            y + height / 2,
          );
          break;
        case 'start':
          ctx.fillText(
            unit,
            x +
              ctx.measureText(tagName_text).width +
              colonWidth +
              ctx.measureText(multiplierValue).width +
              1,
            y + height / 2,
          );
          break;
        case 'space-between':
          ctx.fillText(unit, x + width - ctx.measureText(unit).width, y + height / 2);
          break;
      }
      ctx.restore();
      break;
    case 'value_unit':
    case 'unit_value':
      const valueText = chooseLayout === 'value_unit' ? multiplierValue : unit;
      const unitText = chooseLayout === 'value_unit' ? unit : multiplierValue;
      // -------------- 数值 -------------
      ctx.save();
      commonSettings(ctx, pen, fontSize);
      switch (justifyType) {
        case 'center':
          ctx.fillText(
            valueText,
            x + width / 2 - colonWidth / 2 - ctx.measureText(valueText).width,
            y + height / 2,
          );
          break;
        case 'start':
        case 'space-between':
        case undefined:
          ctx.fillText(valueText, x, y + height / 2);
          break;
      }
      ctx.restore();
      // -------------- 单位 -------------
      ctx.save();
      commonSettings(ctx, pen, fontSize);
      switch (justifyType) {
        case 'center':
          ctx.fillText(unitText, x + width / 2 + colonWidth / 2, y + height / 2);
          break;
        case 'start':
          ctx.fillText(unitText, x + colonWidth + ctx.measureText(valueText).width, y + height / 2);
          break;
        case undefined:
        case 'space-between':
          ctx.fillText(unitText, x + width - ctx.measureText(unitText).width, y + height / 2);
          break;
      }
      ctx.restore();
      break;
  }
}
function commonSettings(ctx: CanvasRenderingContext2D, pen: Pen, fontSize) {
  ctx.font = getFont({
    fontSize: fontSize,
    fontWeight: pen?.fontWeight ?? 'normal',
    fontFamily: pen?.fontFamily ?? 'Microsoft',
    fontStyle: pen?.fontStyle ?? 'normal',
  });
  ctx.fillStyle = pen?.textColor ?? '#ffffff'; // 字体颜色
  ctx.textAlign = 'left';
}
