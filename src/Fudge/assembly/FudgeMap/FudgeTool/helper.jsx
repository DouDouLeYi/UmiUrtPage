import { ArrowsAltOutlined, ShrinkOutlined, MinusOutlined, PlusOutlined } from '#/utils/antdIcons';

export const toolList = {
  zoom: ['enlarge', 'zoomOut'],
  fullscreen: ['fullscreen'],
  resetZoom: ['resetZoom'],
  boxSelection: ['boxSelection'],
};
export const toolIcon = {
  enlarge: {
    icon: PlusOutlined,
    type: 'enlarge',
  },
  zoomOut: {
    icon: MinusOutlined,
    type: 'zoomOut',
  },
  fullscreen: {
    type: 'fullscreen',
    fullIcon: ShrinkOutlined,
    notFullIcon: ArrowsAltOutlined,
  },
  resetZoom: {
    icon: 'iconfuwei',
    type: 'resetZoom',
    iconType: 'url',
  },
  boxSelection: {
    icon: 'iconkuangxuan',
    type: 'boxSelection',
    iconType: 'url',
    isHighlight: true,
  },
};

export const setOptions = (options) => {
  const tools = {};
  options.forEach((k) => {
    if (toolList[k]) {
      tools[k] = toolList[k];
    }
  });
  return tools;
};
