import { commonAttr } from '@/pages/Sugar/candy/core/assembly/helper';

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
