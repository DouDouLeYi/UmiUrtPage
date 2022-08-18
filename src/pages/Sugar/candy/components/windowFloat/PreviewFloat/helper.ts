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
};

export const floatEnum = (type, iconColor) => {
  switch (type) {
    case 'breaker':
      return [
        {
          left: '分闸',
          right: '',
          type: 'text',
          id: FLOAT_ID_ENUM.opening,
          noDrop: iconColor === ICON_COLOR_ENUM.true,
        },
        {
          left: '合闸',
          right: '',
          type: 'text',
          id: FLOAT_ID_ENUM.closing,
          noDrop: iconColor === ICON_COLOR_ENUM.false,
        },
      ];
    default:
      return [];
  }
};
