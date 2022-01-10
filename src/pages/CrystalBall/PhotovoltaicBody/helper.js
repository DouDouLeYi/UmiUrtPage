import { MinusOutlined, ArrowsAltOutlined, PlusOutlined, SettingOutlined } from '#/utils/antdIcons';
const MENUICON = [
  { type: ArrowsAltOutlined, value: 'all' },
  { type: PlusOutlined, value: '+' },
  { type: MinusOutlined, value: '-' },
  { type: SettingOutlined, value: 'setting' },
];
const SETTRING_INPUT = [
  {
    label: '当前图片宽度:',
    value: 'width',
  },
  {
    label: '当前图片高度:',
    value: 'height',
  },
  {
    label: '当前中心点偏移X:',
    value: 'x',
  },
  {
    label: '当前中心点偏移Y:',
    value: 'y',
  },
];
export { MENUICON, SETTRING_INPUT };
