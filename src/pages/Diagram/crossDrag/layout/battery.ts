import { commonAttr } from '@/pages/Sugar/candy/core/assembly/helper';

export default (pen: any) => {
  return {
    otherParams: {
      title: `编辑电池组件`,
      isTitleNode: true,
    },
    initialValue: {
      ...pen.data,
    },
    column: [
      {
        type: 'input',
        id: 'value',
        label: '数据',
      },
      {
        type: 'select',
        label: '状态',
        id: 'status',
        otherAttribute: {
          allowClear: true,
        },
        options: [
          {
            label: '充电',
            value: '充电',
          },
          {
            label: '放电',
            value: '放电',
          },
          {
            label: '非充非放',
            value: '非充非放',
          },
        ],
      },
      {
        type: 'table',
        id: 'deviceList',
        label: 'table数据:',
        span: 24,
        otherTableAttribute: {
          hideAction: true,
          isView: true,
          hideOperationCol: true,
        },
        columns: [
          {
            name: '类型',
            label: '类型',
            code: 'type',
            id: 'type',
            type: 'input',
            otherAttribute: {
              allowClear: true,
              rules: [{ required: false, message: '请输入文本' }],
            },
          },
          ...commonAttr(
            {
              otherAttribute: {
                allowClear: false,
                rules: [{ required: true, message: '请选择设备编号' }],
              },
            },
            {
              otherAttribute: {
                allowClear: false,
                rules: [{ required: true, message: '请选择点位名称' }],
              },
            },
          ),
          {
            name: '默认值',
            label: '默认值',
            code: 'defaultValue',
            id: 'defaultValue',
            type: 'input',
            otherAttribute: {
              rules: [{ required: true, message: '请输入默认值' }],
            },
            defaultValue: true,
          },
          {
            name: '终端的deviceId',
            label: '终端的deviceId',
            code: 'targetId',
            id: 'targetId',
            type: 'input',
            otherAttribute: {
              hidden: true,
            },
            defaultValue: true,
          },
        ],
      },
      {
        label: '是否处理',
        id: 'isHandle',
        type: 'input',
        otherAttribute: {
          hidden: true,
        },
      },
      {
        label: '是否电池',
        id: 'assetType',
        type: 'input',
        otherAttribute: {
          hidden: true,
        },
      },
    ],
    staticParams: {},
  };
};
