const TOOL_LIST = [
  {
    name: '全部',
    key: 'all',
  },
  {
    name: '风机',
    key: 'fan',
    bgColor: '#18A0FB',
  },
  {
    name: '光伏',
    key: 'pv',
    bgColor: '#FA752B',
  },
];
export const LENGD_LIST = (isManScreen?: boolean) => {
  if (isManScreen) {
    return [
      ...TOOL_LIST,
      {
        name: '储能',
        key: 'cn',
        bgColor: '#fff',
      },
    ];
  }
  return TOOL_LIST;
};

export const DY_FH_ENUM = (obj = {}) => {
  let list = [];
  [
    {
      name: '电源',
      key: 'dy',
      bgColor: '#FA752B',
    },
    {
      name: '负荷',
      key: 'fh',
      bgColor: '#18A0FB',
    },
  ].forEach((s) => {
    if (obj[s.key]) {
      list.push({ ...s });
    }
  });
  if (list?.length > 1) {
    list = [].concat(
      [
        {
          name: '全部',
          key: 'all',
        },
      ],
      list,
    );
  }
  return list;
};

export const MAP_OBJ = {
  all: '',
  fan: '风电',
  pv: '光伏',
  cn: '储能',
  fh: 'FH_STATION_CODE',
  dy: 'DY_STATION_CODE',
};
