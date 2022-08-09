export interface FloatMenuProps {
  left: string;
  right: string;
  id: string;
  type: string;
  noDrop: boolean;
  value?: any;
}

export const FLOAT_ID_ENUM: any = {
  openBrake: 'open-brake',
  closeBrake: 'close-brake',
};

export const FLOAT_ENUM = [
  {
    left: '分闸',
    right: '',
    type: 'text',
    id: FLOAT_ID_ENUM.openBrake,
    value: '1',
  },
  {
    left: '合闸',
    right: '',
    type: 'text',
    id: FLOAT_ID_ENUM.closeBrake,
    value: '0',
  },
];
