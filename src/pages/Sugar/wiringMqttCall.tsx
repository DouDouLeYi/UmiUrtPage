import type { IPensSlideProps } from '@/pages/Sugar/helper';
import { ICON_COLOR_ENUM, ICON_ENUM } from '@/pages/Sugar/helper';

export default function (canvas, data, type) {
  switch (type) {
    case 'render':
      const pens = canvas?.store?.data?.pens || [];
      pens?.forEach((def: IPensSlideProps) => {
        if (Array.isArray(data)) {
          data.forEach((item: IPensSlideProps) => {
            if (item.id === def.id) {
              if (def.name !== 'text') {
                let typeName = def?.data?.typeName ? def?.data?.typeName : '',
                  iconColor = '';
                if (def.icon && def?.data?.typeName && item.value) {
                  let currentValue = String(Number(item.value));
                  if (def?.data?.defaultValue) {
                    currentValue = currentValue === def?.data?.defaultValue ? '1' : '0';
                  }
                  if (['True', 'False'].includes(item.value)) {
                    currentValue = item.value === 'True' ? '1' : '0';
                  }
                  switch (currentValue) {
                    case '1':
                      typeName = def?.data?.typeName.split('-')[0] + '-bihe';
                      iconColor = ICON_COLOR_ENUM.true;
                      break;
                    case '0':
                      typeName = def?.data?.typeName.split('-')[0] + '-duankai';
                      iconColor = ICON_COLOR_ENUM.false;
                      break;
                    default:
                      typeName = def?.data?.typeName || '';
                      iconColor = def?.iconColor || ICON_COLOR_ENUM?.null;
                      break;
                  }
                  typeName = ICON_ENUM[typeName] ? typeName : def?.data?.typeName || '';
                  def.icon = ICON_ENUM[typeName];
                  def.data.typeName = typeName;
                  def.iconColor = iconColor;
                } else {
                  typeName = def?.data?.typeName || '';
                  iconColor = def?.iconColor || ICON_COLOR_ENUM?.null;
                  typeName = ICON_ENUM[typeName] ? typeName : def?.data?.typeName || '';
                  def.icon = ICON_ENUM[typeName];
                  def.data.typeName = typeName;
                  def.iconColor = iconColor;
                }
              } else {
                def.text = def.text.split('：')[0] + `：${item.value || 0}`;
              }
            }
          });
        }

        if (!def?.iconColor) {
          def.iconColor = ICON_COLOR_ENUM.null;
        }
        canvas?.setValue({
          id: def?.id,
          text: def?.text || '',
          icon: def?.icon,
          iconColor: def?.iconColor,
          data: def?.data || {},
        });
      });
      break;
  }
}
