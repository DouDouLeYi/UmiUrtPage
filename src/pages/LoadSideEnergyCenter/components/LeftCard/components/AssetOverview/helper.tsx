export const RIGHT_TOOL_LIST = [
  {
    name: '当前功率',
    unit: 'MW',
    toolKey: 'currentPower',
    valueKey: 'currentPower',
  },
  {
    name: '总装机容量',
    unit: 'MW',
    toolKey: 'totalCapacity',
    valueKey: 'totalCapacity',
  },
];

export const BOTTOM_TOOL_LIST = [
  {
    bottomTitle: ['当日', '当年'],
    bottomKey: ['currentDay', 'currentYear'],
    toolKey: 'toolOne',
  },
  {
    bottomTitle: ['当月', '累计'],
    bottomKey: ['currentMonth', 'total'],
    toolKey: 'toolTwo',
  },
];
