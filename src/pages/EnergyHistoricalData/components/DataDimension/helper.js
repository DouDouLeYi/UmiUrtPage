export const DIMENSION_DATA = {
  style: 'ant-radio-margin-right',
  default: 'equipment',
  type: 'dimensionData',
  renderList: [
    {
      name: '设备',
      value: 'equipment',
    },
    // {
    //   name: '项目',
    //   value: 'project',
    // },
  ],
};

export const LIST_TYPE = {
  style: 'ant-radio-margin-left',
  default: 'trend',
  type: 'listType',
  renderList: [
    {
      name: '列表',
      value: 'list',
      kind: '1',
      size: 'large',
    },
    {
      name: '趋势图',
      value: 'trend',
      kind: '2',
      size: 'large',
    },
  ],
};
