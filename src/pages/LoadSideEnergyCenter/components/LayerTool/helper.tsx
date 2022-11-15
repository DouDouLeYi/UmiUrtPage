import icon_layer_one from '@/assets/loadimg/icon-layer-one.png';
import icon_layer_two from '@/assets/loadimg/icon-layer-two.png';
import icon_layer_thr from '@/assets/loadimg/icon-layer-thr.svg';
import icon_layer_one_origin from '@/assets/loadimg/icon_layer_one_origin.png';
import icon_layer_two_origin from '@/assets/loadimg/icon_later_two_origin.png';
import icon_layer_thr_origin from '@/assets/loadimg/icon_layer_thr_origin.svg';
// @ts-ignore
import { MENU_TYPE_CODE } from '@/pages/LoadSideEnergyCenter/helper.js';

const COMMON_LAYER = [
  {
    imgKey: 'time',
    imgSrc: icon_layer_one_origin,
    checkedImgSrc: icon_layer_one,
  },
  {
    imgKey: 'person',
    style: { width: '19px', height: '19px' },
    imgSrc: icon_layer_two_origin,
    checkedImgSrc: icon_layer_two,
  },
];

export const IMG_LIST = (menuCode: string) => {
  switch (menuCode) {
    case MENU_TYPE_CODE.GREEN_CERTIFI_CENTER:
      return [
        {
          imgKey: 'green',
          style: { width: '20px', height: '20px' },
          imgSrc: icon_layer_thr_origin,
          checkedImgSrc: icon_layer_thr,
        },
        ...COMMON_LAYER,
      ];
    default:
      return COMMON_LAYER;
  }
};
