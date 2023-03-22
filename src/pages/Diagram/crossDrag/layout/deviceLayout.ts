import { commonAttr } from '@/pages/Sugar/candy/core/assembly/helper';
import _ from 'lodash';

export default (pen: any) => {
  return {
    otherParams: {
      title: `编辑“${pen.name}”组件`,
      isTitleNode: true,
    },
    initialValue: {
      ...pen.data,
    },
    column: [
      ...commonAttr(
        {
          otherAttribute: {
            allowClear: true,
            rules: [{ required: true, message: '请选择设备编号' }],
          },
        },
        {
          otherAttribute: {
            allowClear: true,
            rules: [{ required: true, message: '请选择点位名称' }],
          },
        },
      ),
    ],
    staticParams: {},
  };
};

export const pvConf = (pen: any) => {
  const typeObj = {
    pv_HJJCY: 'E0691',
    pv_ZC: 'E02L1',
    pv_HLX: 'E02J1',
  };
  const colList = [
    {
      type: 'input',
      label: '一行几列',
      id: 'colNum',
      otherAttribute: {
        rules: [{ required: true, message: '一行几列必须' }],
      },
    },
    {
      type: 'input',
      label: '列间距',
      id: 'colSpacing',
      otherAttribute: {
        rules: [{ required: true, message: '列间距必须' }],
      },
    },
    {
      type: 'input',
      label: '行间距',
      id: 'rowSpacing',
      otherAttribute: {
        rules: [{ required: true, message: '行间距必须' }],
      },
    },
    {
      type: 'input',
      label: '长',
      id: 'width',
      otherAttribute: {
        rules: [{ required: true, message: '长必须' }],
      },
    },
    {
      type: 'input',
      label: '宽',
      id: 'height',
      otherAttribute: {
        rules: [{ required: true, message: '宽必须' }],
      },
    },
    {
      type: 'select',
      label: '设备类型',
      id: 'type',
      otherAttribute: {
        rules: [{ required: pen.penType === 'pv_NBQ', message: '选择类型' }],
        allowClear: true,
        hidden: pen.penType !== 'pv_NBQ',
      },
      options:
        pen.penType !== 'pv_NBQ'
          ? [
              {
                label: '环境检测仪',
                value: 'E0691',
              },
              {
                label: '汇流箱',
                value: 'E02J1',
              },
              {
                label: '光伏组串',
                value: 'E02L1',
              },
            ]
          : [
              {
                label: '集中式逆变器',
                value: 'E02I1',
              },
              {
                label: '组串式逆变器',
                value: 'E02I2',
              },
            ],
    },
    {
      type: 'table',
      id: 'stepId',
      label: '配置项数据:',
      span: 24,
      otherTableAttribute: {
        copyProperties: ['deviceId', 'model'],
      },
      otherAttribute: {
        customRules: 'iot',
      },
      columns: [..._.take(commonAttr(), 2)],
    },
  ];

  return {
    otherParams: {
      title: `编辑“${pen.name}”组件`,
      isTitleNode: true,
    },
    span: 6,
    staticParams: { modalWidth: '50%' },
    initialValue: {
      stepId: [{}],
      colNum: 2,
      colSpacing: 5,
      rowSpacing: 5,
      height: 16,
      width: 25,
      type: pen.penType !== 'pv_NBQ' ? typeObj[pen.penType] : '',
    },
    filterAttrIdList: ['stepId', 'colNum', 'colSpacing', 'rowSpacing', 'height', 'width'],
    column: colList,
  };
};
