export interface FloatMenuProps {
  left: string;
  right: string;
  id: string;
  type: string;
  noDrop: boolean;
  value?: any;
}

export const FLOAT_ID_ENUM: any = {
  opening: 'Opening',
  closing: 'Closing',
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
          value: '0',
          noDrop: defaultValue === '0' ? false : true,
        },
        {
          left: '合闸',
          right: '',
          type: 'text',
          id: FLOAT_ID_ENUM.closing,
          value: '1',
          noDrop: defaultValue === '1' ? false : true,
        },
      ];
    default:
      return [];
  }
};
