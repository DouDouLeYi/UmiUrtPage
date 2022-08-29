import type { IPensSlideProps } from '@/pages/Sugar/helper';
import { ICON_COLOR_ENUM, ICON_ENUM } from '@/pages/Sugar/helper';
import _ from 'lodash';

export default function (canvas, data, relationObj, type) {
  switch (type) {
    case 'render':
      data.forEach((item: IPensSlideProps) => {
        (relationObj[item.id] ?? []).forEach((rid) => {
          const pen = canvas.findOne(rid);
          if (pen) {
            onHandlePen(canvas, pen, item);
          }
        });
      });
      break;
    case 'renderAll':
      const dataObj = {};
      data.forEach((m) => {
        if (m.id) {
          dataObj[m.id] = m;
        }
      });
      const pens = canvas?.store?.data?.pens ?? [];
      pens?.forEach((pen: IPensSlideProps) => {
        const relId = `${pen?.data?.deviceId ?? ''}${pen?.data?.tagName ?? ''}`;
        if (relationObj[relId]) {
          relationObj[relId] = _.uniq([...relationObj[relId], pen.id]);
        } else {
          relationObj[relId] = [pen.id];
        }
        onHandlePen(canvas, pen, dataObj[relId]);
      });
      break;
  }
}
function onHandlePen(canvas, pen, item = {}) {
  const params: any = {};

  if (pen.name === 'text' && pen?.data?.tagName) {
    params.text = pen.text.split('：')[0] + `：${item.value || 0}`;
  } else if (['unitValue', 'tagUnit'].includes(pen.name)) {
    params.data = {
      ...(pen?.data ?? {}),
      value: `${item.value || 0}`,
    };
  } else {
    let currentValue = String(Number(item.value));
    if (pen?.data?.defaultValue) {
      currentValue = currentValue === pen?.data?.defaultValue ? '1' : '0';
    }
    if (['True', 'False'].includes(item.value)) {
      currentValue = item.value === 'True' ? '1' : '0';
    }
    if (pen?.data?.handelType) {
      const handelObj = pen?.data?.handelType ?? {};
      const statusKey = pen?.data.statusKey ?? 'statusKey';
      params.data = {
        ...(pen?.data ?? {}),
        [statusKey]: handelObj[currentValue] ?? {},
      };
    } else if (pen.icon && (pen?.data?.typeName || pen?.initialValue?.typeName) && item.value) {
      let typeName = pen?.data?.typeName ?? pen?.initialValue?.typeName ?? '',
        iconColor = '';
      switch (currentValue) {
        case '1':
          typeName = typeName.split('-')[0] + '-bihe';
          iconColor = ICON_COLOR_ENUM.true;
          break;
        case '0':
          typeName = typeName.split('-')[0] + '-duankai';
          iconColor = ICON_COLOR_ENUM.false;
          break;
        default:
          iconColor = pen?.iconColor || ICON_COLOR_ENUM?.null;
          break;
      }
      typeName = ICON_ENUM[typeName] ? typeName : pen?.data?.typeName || '';
      params.icon = ICON_ENUM[typeName] ?? pen?.icon;
      if (params.data) {
        params.data.typeName = typeName;
      }
      params.iconColor = iconColor;
    } else {
      const typeName = pen?.data?.typeName ?? pen?.initialValue?.typeName ?? '';
      if (ICON_ENUM[typeName]) {
        params.icon = ICON_ENUM[typeName];
        if (params.data) {
          params.data.typeName = typeName;
        }
        params.iconColor = pen?.iconColor ?? ICON_COLOR_ENUM?.null;
      }
    }
  }
  if (!pen?.iconColor) {
    params.iconColor = ICON_COLOR_ENUM.null;
  }
  canvas?.setValue({
    id: pen.id,
    ...params,
  });
}
