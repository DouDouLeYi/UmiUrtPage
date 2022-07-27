import moment from 'moment';
import _ from 'lodash';

export const menuList = {
  preview: ['EAM', '可视化设备台账', '查看设备'],
  edit: ['EAM', '可视化设备台账', '查看设备', '编辑'],
};
export const columnLayout = (props: Record<string, any> = {}) => {
  return [
    {
      type: 'input',
      label: '设备名称',
      id: 'assetName',
      span: 8,
      otherAttribute: { reviseSpan: true, rules: [{ required: true, message: '请输入设备名称' }] },
      otherParams: {},
      defaultValue: true,
    },
    {
      type: 'input',
      label: '设备编号',
      id: 'assetNum',
      span: 8,
      otherAttribute: { reviseSpan: true },
      otherParams: {},
      defaultValue: true,
      disabled: true,
    },
    {
      type: 'treeSelect',
      label: '设备分类',
      id: 'thirdclass',
      span: 8,
      otherAttribute: {
        reviseSpan: true,
        rules: [{ required: false, message: '请选择设备分类' }],
        selectable: true,
        showSearch: true,
      },
      response: {
        getGlobal: true,
        dicUrl: 'assetList',
      },
      defaultValue: true,
      disabled: true,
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
      otherAttribute: { reviseSpan: true, rules: [{ required: true, message: '请输入生产厂家' }] },
      defaultValue: true,
    },
    {
      type: 'input',
      label: '出厂编号',
      id: 'factoryNum',
      span: 8,
      otherAttribute: { reviseSpan: true, rules: [{ required: true, message: '请输入出厂编号' }] },
      defaultValue: true,
    },
    {
      type: 'input',
      label: '设备型号',
      id: 'unitType',
      span: 8,
      otherAttribute: { reviseSpan: true, rules: [{ required: true, message: '请输入设备型号' }] },
      defaultValue: true,
    },
    {
      type: 'datePicker',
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
      disabled: true,
    },
    {
      type: 'cascader',
      label: '所属资产结构',
      id: 'locationId',
      span: 8,
      otherAttribute: {
        reviseSpan: true,
        rules: [{ required: true, message: '请选择所属资产结构' }],
        showSearch: true,
      },
      response: {
        dicUrl: '/eam-ledger/asset/assetStructure',
        dicMethod: 'post',
        otherParams: {
          tableId: 17,
          pageType: 1,
          currentPage: 1,
          size: 10,
          parent: '',
          deptNum: '',
          assetnum: props?.assetNum ?? '',
          udbelong: props?.deptNum ?? '',
        },
      },
      optionsField: {
        cValue: 'value',
        cLabel: 'title',
        children: 'children',
      },
      defaultValue: true,
    },
    {
      type: 'input',
      label: '父级设备',
      id: 'parentAssetName',
      span: 8,
      otherAttribute: {
        reviseSpan: true,
      },
      defaultValue: true,
    },
    {
      type: 'select',
      label: '设备状态',
      id: 'assetStatus',
      span: 8,
      otherAttribute: {
        reviseSpan: true,
        rules: [
          {
            required: true,
            message: '请选择设备状态',
          },
        ],
      },
      response: {
        dicUrl: '/eam-ledger/asset/getDeviceStatus',
        dicMethod: 'post',
        otherParams: {
          assetnum: props?.assetNum ?? '',
          deptNum: '',
          formId: 57,
          selectType: 'edit',
          tableId: '15',
        },
        disKey: {
          key: 'treeList',
        },
      },
      optionsField: {
        cValue: 'value',
        cLabel: 'title',
      },
      defaultValue: true,
    },
    {
      type: 'select',
      label: '项目信息',
      id: 'stage',
      span: 8,
      otherAttribute: {
        reviseSpan: true,
        rules: [
          {
            required: true,
            message: '请选择项目信息',
          },
        ],
      },
      defaultValue: true,
      response: {
        dicUrl: `/eam-ledger/asset/getListByStationNum/${props?.deptNum ?? ''}`,
        dicMethod: 'GET',
        disKey: {
          key: 'treeList',
        },
      },
      optionsField: {
        cValue: 'value',
        cLabel: 'title',
      },
    },
    {
      type: 'datePicker',
      label: '出质保期',
      id: 'bxdqr',
      span: 8,
      otherAttribute: { reviseSpan: true },
      defaultValue: true,
    },
  ];
};

export const attributeLayout = (list) => {
  return [
    ...list.map((item) => {
      switch (item.attributeType) {
        case 'STRING':
        default:
          return {
            type: 'input',
            label: item.attributeName,
            id: item.attribute,
            span: 8,
            otherAttribute: { reviseSpan: true },
            defaultValue: true,
          };
        case 'DATE':
          return {
            type: 'datePicker',
            label: item.attributeName,
            id: item.attribute,
            span: 8,
            otherAttribute: { reviseSpan: true },
            defaultValue: true,
          };
      }
    }),
  ];
};

export const onfixedData = (asset) => {
  return columnLayout().reduce((pre, acc) => {
    const value = asset?.[acc.id] ?? '';
    if (['input'].includes(acc.type)) {
      return { ...pre, ...{ [acc.id]: value } };
    }
    if (['cascader'].includes(acc.type)) {
      return { ...pre, ...{ [acc.id]: _.isArray(value) ? value : [value] } };
    }
    if (['datePicker'].includes(acc.type)) {
      return {
        ...pre,
        ...{
          [acc.id]: moment(value).isValid() ? moment(value) : '',
        },
      };
    }
    if (['divider'].includes(acc.id)) {
      return pre;
    }
    return { ...pre, ...{ [acc.id]: value } };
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
        [att.attribute]: moment(value).isValid() ? moment(value) : value,
      };
  }
};
