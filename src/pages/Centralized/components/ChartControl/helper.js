import { OPERATE_ENUM } from '@/pages/Centralized/helper';

const ICON_LIST = [
  {
    type: 'isFullScreen',
    icon: 'iconfangda',
    isFullScreen: false,
    show: [
      OPERATE_ENUM.OPERATE_STATION,
      OPERATE_ENUM.OPERATE_DIAGRAM,
      OPERATE_ENUM.OPERATE_FAN_MATRIX,
    ],
    style: {
      margin: '0 0 8px 0',
      borderRadius: 5,
    },
  },
  // {
  //   type: "deptView_AirForce",  // icon唯一值
  //   icon: "iconVector1",
  //   show: [OPERATE_ENUM.OPERATE_STATION], // 都需要在哪些页面展示
  //   style: {
  //     margin: "0 0 8px 2px",
  //     borderRadius: "0 5px 5px 0"
  //   },
  //   current: 'DeptView',  // 判断当前页面与该icon是否一致，改变颜色
  //   isShowChildren: false,  // 是否展示children,
  //   text: 'GIS视图',
  //   position: 'right',
  //   activedColor: '#18A0FB',
  //   children: [
  //     {
  //       type: "deptView_matrix",
  //       icon: "iconFrame",
  //       current: 'DeptFanView',
  //       text: '矩阵视图',
  //       position: 'bottom',
  //       activedColor: '#18A0FB',
  //       style: {},
  //     },
  //     {
  //       type: "deptView_circuit",
  //       icon: "iconGroup1639",
  //       current: 'DeptFanView',
  //       text: '馈线视图',
  //       position: 'bottom',
  //       activedColor: '#18A0FB',
  //       style: {
  //         borderRadius: "5px 0 0 5px"
  //       },
  //     },
  //   ]
  // },
  {
    type: 'Enlarge',
    icon: 'iconplus',
    show: [OPERATE_ENUM.OPERATE_STATION],
    style: {
      margin: '0 0 2px 0',
      borderRadius: '5px 5px 0 0',
    },
  },
  {
    type: 'Narrow',
    icon: 'iconminus',
    show: [OPERATE_ENUM.OPERATE_STATION],
    style: {
      margin: '0 0 8px 0',
      borderRadius: '0 0 5px 5px',
    },
  },
  {
    type: 'Reset',
    icon: 'iconfuwei',
    show: [OPERATE_ENUM.OPERATE_STATION],
    text: '重置视图',
    style: {
      margin: '0 0 8px 0',
      borderRadius: 5,
    },
  },
  // {
  //     type: "Camera",
  //     icon: "iconVector",
  //     style: {
  //         margin: "0 0 8px 0",
  //         borderRadius: 5
  //     },
  // }
];

const ADD_AND_SUB = {
  Enlarge: 2,
  Narrow: 0,
};

const CHART_EVENT = {
  ENUM_DEPTVIEW: 'DeptView',
  ENUM_WIRING: 'WiringDiagram',
  ENUM_DEPTFANVIEW: 'DeptFanView',

  ENUM_ENLARGE: 'Enlarge',
  ENUM_NARROW: 'Narrow',
  ENUM_DEPTVIEW_AIRFORCE: 'deptView_AirForce',
  ENUM_DEPTVIEW_MATRIX: 'deptView_matrix',
  ENUM_DEPTVIEW_CIRCUIT: 'deptView_circuit',
  ENUM_RESET: 'Reset',
  ENUM_ISFULLSCREEN: 'isFullScreen',
  ENUM_CAMERA: 'Camera',
};

const TOOLTIP_LIST = [
  CHART_EVENT.ENUM_DEPTVIEW_AIRFORCE,
  CHART_EVENT.ENUM_RESET,
  CHART_EVENT.ENUM_DEPTVIEW_MATRIX,
  CHART_EVENT.ENUM_DEPTVIEW_CIRCUIT,
];
const COLOR_A0FB_LIST = [
  CHART_EVENT.ENUM_DEPTVIEW_AIRFORCE,
  CHART_EVENT.ENUM_DEPTVIEW_MATRIX,
  CHART_EVENT.ENUM_DEPTVIEW_CIRCUIT,
];

export { ICON_LIST, ADD_AND_SUB, CHART_EVENT, TOOLTIP_LIST, COLOR_A0FB_LIST };
