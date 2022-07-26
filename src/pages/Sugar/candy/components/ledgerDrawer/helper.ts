import moment from 'moment';

export const columnLayout = [
  {
    type: 'input',
    label: '设备名称',
    id: 'assetName',
    span: 8,
    otherAttribute: { reviseSpan: true },
    otherParams: {},
    defaultValue: true,
  },
  {
    type: 'input',
    label: '设备编号',
    id: 'assetnum',
    span: 8,
    otherAttribute: { reviseSpan: true },
    otherParams: {},
    defaultValue: true,
  },
  {
    type: 'treeSelect',
    label: '设备分类',
    id: 'thirdclass',
    span: 8,
    otherAttribute: { reviseSpan: true },
    otherParams: {},
    defaultValue: true,
  },
  {
    type: 'divider',
    label: '分割',
    id: 'divider',
    span: 24,
    otherAttribute: { reviseSpan: true },
    otherParams: {},
    defaultValue: true,
  },
  {
    type: 'input',
    label: '生产厂家',
    id: 'productId',
    span: 8,
    otherAttribute: { reviseSpan: true },
    defaultValue: true,
  },
  {
    type: 'input',
    label: '出厂编号',
    id: 'factoryNum',
    span: 8,
    otherAttribute: { reviseSpan: true },
    defaultValue: true,
  },
  {
    type: 'input',
    label: '设备型号',
    id: 'unitType',
    span: 8,
    otherAttribute: { reviseSpan: true },
    defaultValue: true,
  },
  {
    type: 'input',
    label: '安装日期',
    id: 'installTime',
    span: 8,
    otherAttribute: { reviseSpan: true },
    defaultValue: true,
  },
  {
    type: 'input',
    label: '所属场站',
    id: 'deptName',
    span: 8,
    otherAttribute: { reviseSpan: true },
    defaultValue: true,
  },
  {
    type: 'input',
    label: '所属资产结构',
    id: 'locationName',
    span: 8,
    otherAttribute: { reviseSpan: true },
    defaultValue: true,
  },
  {
    type: 'input',
    label: '父级设备',
    id: 'parentAssetName',
    span: 8,
    otherAttribute: { reviseSpan: true },
    defaultValue: true,
  },
  {
    type: 'input',
    label: '设备状态',
    id: 'assetStatus',
    span: 8,
    otherAttribute: { reviseSpan: true },
    defaultValue: true,
  },
  {
    type: 'input',
    label: '项目信息',
    id: 'stage',
    span: 8,
    otherAttribute: { reviseSpan: true },
    defaultValue: true,
  },
  {
    type: 'input',
    label: '出质保期',
    id: 'bxdqr',
    span: 8,
    otherAttribute: { reviseSpan: true },
    defaultValue: true,
  },
];

export const attributeLayout = (list) => {
  return [
    ...columnLayout,
    ...list.map((item) => {
      return attributeType(item);
    }),
  ];
};

const attributeType = (data) => {
  switch (data.attributeType) {
    case 'STRING':
    default:
      return {
        type: 'input',
        label: data.attributeName,
        id: data.attribute,
        span: 8,
        otherAttribute: { reviseSpan: true },
        defaultValue: true,
      };
    case 'DATE':
      return {
        type: 'datePicker',
        label: data.attributeName,
        id: data.attribute,
        span: 8,
        otherAttribute: { reviseSpan: true },
        defaultValue: true,
      };
  }
};

export const fixedParameters = [
  'assetName',
  'assetnum',
  'thirdclass',
  'productId',
  'factoryNum',
  'unitType',
  'installTime',
  'deptName',
  'locationName',
  'parentAssetName',
  'assetStatus',
  'stage',
  'bxdqr',
];
export const onfixedData = (asset) => {
  return fixedParameters.reduce((pre, acc) => {
    return { ...pre, ...{ [acc]: asset?.[acc] ?? '' } };
  }, {});
};

export const onDynamicParameters = (assetPer, attList) => {
  return attList.reduce((pre, att) => {
    return { ...pre, ...onDynamicData(att, assetPer) };
  }, {});
};
const onDynamicData = (att, assetPer) => {
  const value = assetPer?.[att.attribute] ?? '';
  switch (att.attributeType) {
    case 'STRING':
    default:
      return {
        [att.attribute]: value,
      };
    case 'DATE':
      return {
        [att.attribute]: value ? moment(value) : value,
      };
  }
};
