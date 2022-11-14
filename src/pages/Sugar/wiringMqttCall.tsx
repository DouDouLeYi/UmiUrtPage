import type { IPensSlideProps } from '@/pages/Sugar/helper';
import { ICON_COLOR_ENUM, ICON_ENUM } from '@/pages/Sugar/helper';
import _ from 'lodash';
import { BATTERY_TYPE } from '@/pages/Sugar/candy/registerComp/Battery/helper';

export default function (canvas, data, relationObj, type, isMqtt = false) {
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
        if (['battery'].includes(pen.name)) {
          pen?.data?.deviceList?.forEach((v) => {
            const batteryId = `${v?.deviceId ?? ''}${v?.tagName ?? ''}`;
            if (!_.isEmpty(dataObj[batteryId]) || !isMqtt)
              onHandlePen(canvas, pen, dataObj[batteryId]);
          });
        } else {
          const relId = `${pen?.data?.deviceId ?? ''}${pen?.data?.tagName ?? ''}`;
          if (relationObj[relId]) {
            relationObj[relId] = _.uniq([...relationObj[relId], pen.id]);
          } else {
            relationObj[relId] = [pen.id];
          }
          if (!_.isEmpty(dataObj[relId]) || !isMqtt) onHandlePen(canvas, pen, dataObj[relId]);
        }
      });
      break;
  }
}
function onHandlePen(canvas, pen, item = {}, isLine = false) {
  let params: any = {};
  if (pen.name === 'text' && pen?.data?.tagName) {
    params.text = pen.text.split('：')[0] + `：${item.value || 0}`;
  } else if (pen.name === 'control-text' && pen?.data?.tagName) {
    params.text = `${item.value ?? '-'}`;
  } else if (pen.name === 'conch-text' && pen?.data?.tagName) {
    const { precision = 0 } = pen?.data || {};
    params.text = _.isNil(item.value) ? '-' : _.round(item.value, precision);
  } else if (['unitValue', 'tagUnit'].includes(pen.name)) {
    params.data = {
      ...(pen?.data ?? {}),
      value: `${item.value || 0}`,
    };
  } else if (['battery'].includes(pen.name)) {
    if (item.tagName === item.assetType) {
      let lineIds = [];
      const targetId = pen?.data?.deviceList?.[0].targetId || [];
      (canvas?.store?.data?.pens || [])?.forEach((s) => {
        if (s.name === 'terminal' && targetId.includes(s?.data?.deviceId)) {
          const lines = _.intersection(
            s.connectedLines.map((s) => s.lineId),
            pen.connectedLines.map((s) => s.lineId),
          );
          if (!_.isEmpty(lines)) {
            lineIds = [...lines];
          }
        }
      });
      if (!_.isEmpty(lineIds)) {
        lineIds.forEach((lid) => {
          // onHandlePen(canvas, canvas.findOne(lid), BATTERY_TYPE?.[item.value] || {}, true);
          canvas?.setValue({
            id: lid,
            ...(BATTERY_TYPE?.[item.value] || BATTERY_TYPE['非充非放']),
          });
          if (['充电', '放电'].includes(item.value)) {
            canvas.startAnimate(lid);
          } else {
            canvas.stopAnimate(lid);
          }
        });
      }
      params.data = {
        ...(pen?.data ?? {}),
        status: `${item.value || '非充非放'}`,
      };
    } else {
      params.data = {
        ...(pen?.data ?? {}),
        value: `${item.value || 0}`,
      };
    }
  } else if (pen.name === 'line' && isLine) {
    params = { ...params, ...item };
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
  // canvas.startAnimate(pen.id);
}
