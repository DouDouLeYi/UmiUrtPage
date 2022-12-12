const TOOL_LIST = [
  {
    name: '全部',
    key: 'all',
  },
  {
    name: '风电',
    key: 'fan',
    bgColor: '#18A0FB',
  },
  {
    name: '光伏',
    key: 'pv',
    bgColor: '#FA752B',
  },
];
export const LENGD_LIST = () => {
  return [
    ...TOOL_LIST,
    {
      name: '储能',
      key: 'cn',
      bgColor: '#9562BF',
    },
  ];
};

export const MAP_OBJ = {
  all: '',
  fan: '风电',
  pv: '光伏',
  cn: '储能',
};
