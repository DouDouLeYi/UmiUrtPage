import moment from 'moment';
import _ from 'lodash';
import { getDvaApp } from 'umi';
import { s8 } from '@topology/core';

export const menuList = {
  preview: ['EAM', '可视化台账', '查看设备'],
  edit: ['EAM', '可视化台账', '查看设备', '编辑'],
};
export const columnLayout = (props: Record<string, any> = {}) => {
  return [
    {
      type: 'input',
      label: '设备名称',
      id: 'description',
      span: 8,
      otherAttribute: { reviseSpan: true, rules: [{ required: true, message: '请输入设备名称' }] },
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
        assignKeys: [
          {
            label: 'thirdclass_desc',
            value: 'title',
          },
        ],
      },
      defaultValue: true,
      disabled: true,
    },
    {
      type: 'input',
      label: '设备分类名称',
      id: 'thirdclass_desc',
      span: 8,
      otherAttribute: {
        hidden: true,
      },
      defaultValue: true,
    },
    {
      type: 'divider',
      label: '分割',
      id: 'divider',
      span: 24,
      otherAttribute: {
        reviseSpan: true,
        styles: {
          margin: '12px 0 24px 0',
        },
      },
      otherParams: {},
      defaultValue: true,
    },
    {
      type: 'input',
      label: '生产厂家',
      id: 'manufacturer',
      span: 8,
      otherAttribute: {
        reviseSpan: true,
        rules: [{ required: true, message: '请输入生产厂家' }],
      },
      defaultValue: true,
    },
    {
      type: 'input',
      label: '生产厂家名称',
      id: 'manufacturer_desc',
      span: 8,
      otherAttribute: { reviseSpan: true, hidden: true },
      defaultValue: true,
    },
    {
      type: 'input',
      label: '出厂编号',
      id: 'ccbh',
      span: 8,
      otherAttribute: { reviseSpan: true, rules: [{ required: true, message: '请输入出厂编号' }] },
      defaultValue: true,
    },
    {
      type: 'input',
      label: '设备型号',
      id: 'unittype',
      span: 8,
      otherAttribute: { reviseSpan: true, rules: [{ required: true, message: '请输入设备型号' }] },
      defaultValue: true,
    },
    {
      type: 'datePicker',
      label: '安装日期',
      id: 'azrq',
      span: 8,
      otherAttribute: { reviseSpan: true },
      defaultValue: true,
    },
    {
      type: 'input',
      label: '所属场站',
      id: 'udbelong_desc',
      span: 8,
      otherAttribute: { reviseSpan: true },
      defaultValue: true,
      disabled: true,
    },
    {
      type: 'input',
      label: '所属场站编号',
      id: 'udbelong',
      span: 8,
      otherAttribute: { hidden: true },
      defaultValue: true,
      disabled: true,
    },
    {
      type: 'input',
      label: '设备大类标识符',
      id: 'udassettype',
      span: 8,
      otherAttribute: { hidden: true },
      defaultValue: true,
      disabled: true,
    },
    {
      type: 'input',
      label: '位置详情名称',
      id: 'location_desc',
      span: 8,
      otherAttribute: {
        hidden: true,
      },
      defaultValue: true,
    },
    {
      type: 'cascader',
      label: '所属资产结构',
      id: 'location',
      span: 8,
      otherAttribute: {
        reviseSpan: true,
        rules: [{ required: true, message: '请选择所属资产结构' }],
        showSearch: true,
        initValue: 'location_desc',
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
          assetnum: props?.assetnum ?? '',
          udbelong: props?.udbelong ?? '',
        },
        assignKeys: [
          {
            label: 'location_desc',
            value: 'title',
          },
        ],
        isAsync: true,
        initData: {
          labels: props.location_desc,
          values: props.location,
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
      id: 'parent_desc',
      span: 8,
      otherAttribute: {
        reviseSpan: true,
        readonly: true,
        allowClear: true,
        resetFields: ['parent_desc', 'parent'],
      },
      otherParams: {
        parentDeviceModal: {
          type: 'parentDevice',
          params: {
            assetnum: props.assetnum,
            udbelong: props.udbelong,
          },
          assignKeys: [
            {
              label: 'parent_desc',
              value: 'description',
            },
            {
              label: 'parent',
              value: 'assetnum',
            },
          ],
        },
      },
      defaultValue: true,
    },
    {
      type: 'input',
      label: '父级设备id',
      id: 'parent',
      span: 8,
      otherAttribute: {
        hidden: true,
      },
      defaultValue: true,
    },
    {
      type: 'select',
      label: '设备状态',
      id: 'status',
      span: 8,
      otherAttribute: {
        reviseSpan: true,
        isEmptyText: '-',
        rules: [
          {
            required: true,
            message: '请选择设备状态',
          },
        ],
        disDesc: {
          isArray: true,
          disDescArray: [
            {
              id: 'status_desc',
              label: 'title',
            },
          ],
        },
      },
      response: {
        dicUrl: '/eam-ledger/asset/getDeviceStatus',
        dicMethod: 'post',
        otherParams: {
          assetnum: props?.assetnum ?? '',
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
      type: 'input',
      label: '设备状态名称',
      id: 'status_desc',
      span: 8,
      otherAttribute: {
        hidden: true,
      },
      defaultValue: true,
    },
    {
      type: 'select',
      label: '项目信息',
      id: 'eq10',
      span: 8,
      otherAttribute: {
        reviseSpan: true,
        isEmptyText: '-',
        rules: [
          {
            required: true,
            message: '请选择项目信息',
          },
        ],
        disDesc: {
          isArray: true,
          disDescArray: [
            {
              id: 'eq10_desc',
              label: 'title',
            },
          ],
        },
      },
      defaultValue: true,
      response: {
        dicUrl: `/eam-ledger/asset/getListByStationNum/${props?.udbelong ?? ''}`,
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
      type: 'input',
      label: '期数名称',
      id: 'eq10_desc',
      span: 8,
      otherAttribute: {
        hidden: true,
      },
      defaultValue: true,
    },
    {
      type: 'datePicker',
      label: '出质保日期',
      id: 'bxdqr',
      span: 8,
      otherAttribute: {
        reviseSpan: true,
        rules: [
          {
            required: true,
            message: '请选择出质保日期',
          },
        ],
      },
      defaultValue: true,
    },
    {
      type: 'datePicker',
      label: '并网日期',
      id: 'tyrq',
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
            otherAttribute: {
              reviseSpan: true,
              rules:
                item.isRequired === 'YES'
                  ? [{ required: true, message: `请输入${item.attributeName}` }]
                  : '',
            },
            defaultValue: true,
          };
        case 'DATE':
          return {
            type: 'datePicker',
            label: item.attributeName,
            id: item.attribute,
            span: 8,
            otherAttribute: {
              reviseSpan: true,
              rules:
                item.isRequired === 'YES'
                  ? [{ required: true, message: `请选择${item.attributeName}` }]
                  : '',
            },
            defaultValue: true,
          };
        case 'NUMBER':
          return {
            type: 'inputNumber',
            label: item.attributeName,
            id: item.attribute,
            span: 8,
            otherAttribute: {
              reviseSpan: true,
              rules:
                item.isRequired === 'YES'
                  ? [{ required: true, message: `请输入${item.attributeName}` }]
                  : '',
            },
            defaultValue: true,
          };
        case 'SELECT':
          return {
            type: 'select',
            label: item.attributeName,
            id: item.attribute,
            span: 8,
            otherAttribute: {
              reviseSpan: true,
              rules:
                item.isRequired === 'YES'
                  ? [{ required: true, message: `请选择${item.attributeName}` }]
                  : '',
              isEmptyText: '-',
            },
            response: {
              dicUrl: item.dictionaryUrl,
              dicMethod: 'get',
              disKey: {
                key: 'treeList',
              },
            },
            optionsField: {
              cValue: 'value',
              cLabel: 'title',
            },
            defaultValue: true,
          };
      }
    }),
  ];
};

/**
 * @description: 固定字段初始值
 * @param {*} asset
 * @return {*}
 */
export const onfixedData = (asset) => {
  return columnLayout().reduce((pre, acc) => {
    const value = asset?.[acc.id] ?? undefined;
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
          [acc.id]: value ? (moment(value).isValid() ? moment(value) : undefined) : undefined,
        },
      };
    }
    if (['divider'].includes(acc.id)) {
      return pre;
    }
    return { ...pre, ...{ [acc.id]: value } };
  }, {});
};

/**
 * @description: 获取动态字段 初始值
 * @param {*} assetPer
 * @param {*} attList
 * @return {*}
 */
export const onDynamicParameters = (assetPer, attList) => {
  return attList.reduce((pre, att) => {
    return { ...pre, ...onDynamicData(att, assetPer) };
  }, {});
};
const onDynamicData = (att, assetPer) => {
  const value = assetPer?.[att.attribute] ?? undefined;
  switch (att.attributeType) {
    case 'STRING':
    default:
      return {
        [att.attribute]: value,
      };
    case 'DATE':
      return {
        [att.attribute]: value ? (moment(value).isValid() ? moment(value) : value) : value,
      };
  }
};

/**
 * @description: 父子设备布局
 * @param {*} props
 * @return {*}
 */
export const parentChildLayout = (columns, subParams, otherParams) => {
  const buttonPermissions = (
    getDvaApp()?._store?.getState()?.global?.configure?.buttonPermissions ?? []
  ).map((v) => v.menuCode);
  const isHavePermission = _.isEmpty(
    _.intersection(
      ['StationMonitorAssetEdit', 'powerDistributionConfigAssetEdit', 'KeShiHuaTaiZhangWebEdit'],
      buttonPermissions,
    ),
  );
  return [
    {
      type: 'tabs',
      id: 'drapUnitTabs',
      label: '',
      span: 24,
      initKey: 'device_details',
      tabsType: 'line',
      conStyle: true,
      showExtra: ['device_details'],
      isHavePermission: isHavePermission,
      otherAttribute: {
        emitId: 'search_parts_76',
        otherParams: otherParams,
      },
      tabs: [
        {
          tab: '设备详情',
          key: 'device_details',
          formComponent: {
            columns: columns,
          },
        },
        {
          tab: '部件信息',
          key: 'parts_information',
          formComponent: {
            columns: subLayout(subParams, isHavePermission),
          },
        },
      ],
    },
  ];
};

export const subLayout = (subParams, isHavePermission = false) => {
  const randomEmitId = s8();
  return [
    {
      type: 'search',
      label: '',
      id: 'keyWord',
      span: 8,
      otherAttribute: {
        placeholder: '搜索',
        emitId: randomEmitId,
        allowClear: true,
        styles: {
          width: '300px',
        },
      },
    },
    {
      type: 'divider',
      label: '分割',
      id: 'sub_divider',
      span: 24,
      otherAttribute: {
        reviseSpan: true,
        styles: {
          margin: '12px 0 24px 0',
        },
      },
      otherParams: {},
      defaultValue: true,
    },
    {
      type: 'table',
      id: 'parts_information',
      label: '',
      span: 24,
      operation: 'partition',
      response: {
        dicTopology: 'parts_information',
        otherParams: subParams,
      },
      otherAttribute: {
        emitId: randomEmitId,
        styles: {
          height: 'auto',
        },
      },
      otherTableAttribute: {
        hideOperationCol: true,
        hideAction: true,
        isPagination: true,
      },
      columns: [
        {
          type: 'text',
          name: '设备编码',
          label: '设备编码',
          code: 'assetnum',
          id: 'assetnum',
          otherAttribute: {},
          width: 120,
        },
        {
          type: 'text',
          name: '设备名称',
          label: '设备名称',
          code: 'description',
          id: 'description',
          otherAttribute: {},
          width: 120,
        },
        {
          type: 'text',
          name: '所属场站',
          label: '所属场站',
          code: 'udbelong_desc',
          id: 'udbelong_desc',
          otherAttribute: {},
          width: 120,
        },
        {
          type: 'text',
          name: '所属资产结构',
          label: '所属资产结构',
          code: 'location_desc',
          id: 'location_desc',
          otherAttribute: {},
          width: 120,
        },
        {
          type: 'text',
          name: '所属资产结构',
          label: '所属资产结构',
          code: 'location',
          id: 'location',
          otherAttribute: {
            hidden: true,
          },
        },
        {
          type: 'text',
          name: '生产厂家',
          label: '生产厂家',
          code: 'manufacturer',
          id: 'manufacturer',
          otherAttribute: {},
          width: 120,
        },
        {
          type: 'text',
          name: '规则型号',
          label: '规则型号',
          code: 'unittype',
          id: 'unittype',
          otherAttribute: {},
          width: 90,
        },
        {
          type: 'text',
          name: '状态',
          label: '状态',
          code: 'status_desc',
          id: 'status_desc',
          otherAttribute: {},
          width: 50,
        },
        {
          type: 'text',
          name: '完成度',
          label: '完成度',
          code: 'percentage',
          id: 'percentage',
          otherAttribute: {},
          width: 50,
        },
        {
          type: 'buttons',
          name: '操作',
          label: '操作',
          code: 'action',
          id: 'action',
          width: 90,
          otherAttribute: {
            buttons: [
              {
                label: '查看',
                key: 'look',
                otherAttribute: {
                  type: 'ledger',
                  formContext: 'preview',
                  emitId: randomEmitId,
                },
              },
              {
                label: '编辑',
                key: 'edit',
                otherAttribute: {
                  type: 'ledger',
                  formContext: 'edit',
                  emitId: randomEmitId,
                  isHavePermission: isHavePermission,
                  infoMessage: '请联系管理员获取权限',
                  styles: isHavePermission ? { color: '#b8b8b8', textShadow: 'none' } : {},
                },
              },
            ],
          },
        },
      ],
    },
  ];
};
