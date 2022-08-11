import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { tekstkestoLayout } from '@/pages/Sugar/candy/core/config/index';

export default [
  {
    name: '常用组件',
    expand: true,
    list: [
      {
        name: '文本框',
        icon: 'icon-text',
        memberType: OPERATION_TYPE.UNIT,
        data: {
          text: '天润',
          rect: {
            width: 160,
            height: 30,
          },
          isTekstkesto: true, // 是否文本框
          activeTab: true,
          name: '文本框',
          initialValue: {
            device: 1,
          },
        },
      },
    ],
  },
];
