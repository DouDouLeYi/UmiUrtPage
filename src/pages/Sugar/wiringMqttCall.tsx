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
                if (def.icon && def?.data?.typeName) {
                  switch (item?.value === item?.defaultValue) {
                    case true:
                      typeName = def?.data?.typeName.split('-')[0] + '-bihe';
                      iconColor = ICON_COLOR_ENUM.true;
                      break;
                    case false:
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
