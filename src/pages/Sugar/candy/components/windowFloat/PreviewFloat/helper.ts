import { ICON_COLOR_ENUM } from '@/pages/Sugar/helper';

export interface FloatMenuProps {
  left: string;
  right: string;
  id: string;
  type: string;
  noDrop: boolean;
  value?: any;
}

export const FLOAT_ID_ENUM: any = {
  opening: 'OPENING',
  closing: 'CLOSING',
  checkDetail: 'CHECK_DETAIL', // 查看详情
  dataQuery: 'DATA_QUERY', // 数据查询
};

export const floatEnum = (type, value) => {
  switch (type) {
    case 'breaker':
      return [
        {
          left: '分闸',
          right: '',
          type: 'text',
          id: FLOAT_ID_ENUM.opening,
          noDrop: [ICON_COLOR_ENUM.true, ICON_COLOR_ENUM.null].includes(value),
        },
        {
          left: '合闸',
          right: '',
          type: 'text',
          id: FLOAT_ID_ENUM.closing,
          noDrop: [ICON_COLOR_ENUM.false, ICON_COLOR_ENUM.null].includes(value),
        },
      ];
    case 'battery':
      return [
        {
          left: '查看详情',
          right: '',
          type: 'text',
          id: FLOAT_ID_ENUM.checkDetail,
          // noDrop: [ICON_COLOR_ENUM.true, ICON_COLOR_ENUM.null].includes(value),
          noDrop: true,
        },
        {
          left: '数据查询',
          right: '',
          type: 'text',
          id: FLOAT_ID_ENUM.dataQuery,
          // noDrop: [ICON_COLOR_ENUM.false, ICON_COLOR_ENUM.null].includes(value),
          noDrop: true,
        },
      ];
    case 'terminal':
      return [
        {
          left: '数据查询',
          right: '',
          type: 'text',
          id: FLOAT_ID_ENUM.dataQuery,
          noDrop: true,
        },
      ];
    default:
      return [];
  }
};
