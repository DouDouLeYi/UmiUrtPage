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

export const FLOAT_ENUM = [
  {
    left: '分闸',
    right: '',
    type: 'text',
    id: FLOAT_ID_ENUM.opening,
    value: '1',
  },
  {
    left: '合闸',
    right: '',
    type: 'text',
    id: FLOAT_ID_ENUM.closing,
    value: '0',
  },
];

export const floatEnum = (type, defaultValue) => {
  switch (type) {
    case 'breaker':
      return [
        {
          left: '分闸',
          right: '',
          type: 'text',
          id: FLOAT_ID_ENUM.opening,
          noDrop: defaultValue === '0',
        },
        {
          left: '合闸',
          right: '',
          type: 'text',
          id: FLOAT_ID_ENUM.closing,
          noDrop: defaultValue === '1',
        },
      ];
    default:
      return [];
  }
};
