import { ImageRes } from '@/assets/img/PVDataControl';

// 基础配置
export const menuCodeConfigModal = {
  WindControl: {
    id: 'WindControl',
    rightTit: '风机列表',
    isFooterButton: true, // 底部是否有button
    filterSidebar: {
      // 左侧
      isCheck: true, // 筛选是否有复选框
      isTreeHeader: true, // 是否保留tree组件的title
      isTreeFooter: true, // 是否保留tree组件的footer
      isTreeHeightAuto: true, // tree组件的高度是否自适应
      isLimitCheckCount: true, // 是否限制选择数量
    },
    operaHistoryIcon: ImageRes.operaHistory2, // 操作历史icon
    data: {
      title: '远程控制',
      array: [
        {
          type: 'tree',
          showCollapsed: true,
          sourceTag: 'deviceFilter',
        },
      ],
    },
    buttonRightList: [
      {
        key: 'fw',
        title: '复位',
      },
      {
        key: 'qd',
        title: '启动',
      },
      {
        key: 'tz',
        title: '停止',
      },
      {
        key: 'xgl',
        title: '限功率运行',
      },
    ], // 右侧button
  },
  InverterControl: {
    id: 'InverterControl',
    rightTit: '风机列表',
    isFooterButton: true,
    filterSidebar: {
      isCheck: true, // 左侧筛选是否有复选框
      isTreeHeader: true, // 是否保留tree组件的title
      isTreeFooter: true, // 是否保留tree组件的footer
      isTreeHeightAuto: true, // tree组件的高度是否自适应
      isLimitCheckCount: true, // 是否限制选择数量
    },
    data: {
      title: '远程控制',
      array: [
        {
          type: 'tree',
          showCollapsed: true,
          sourceTag: 'deviceFilter',
        },
      ],
    },
    operaHistoryIcon: ImageRes.operaHistory2,
    buttonRightList: [
      {
        key: 'qd',
        title: '启动',
      },
      {
        key: 'tz',
        title: '停止',
      },
    ],
  },
  BoosterStationControl: {
    id: 'BoosterStationControl',
    rightTit: '一次接线图',
    isFooterButton: false,
    filterSidebar: {
      isCheck: false, // 左侧筛选是否有复选框
      isTreeHeader: true, // 是否保留tree组件的title
      isTreeFooter: true, // 是否保留tree组件的footer
      isTreeHeightAuto: true, // tree组件的高度是否自适应
      isFooter: true, // 是否保留底部
      isLastCheck: true, // 最后一个子集是否使用复选框
      isLimitCheckCount: true, // 是否限制选择数量
    },
    data: {
      title: '远程控制',
      array: [
        {
          type: 'tree',
          showCollapsed: true,
          sourceTag: 'deviceFilter',
        },
      ],
    },
    operaHistoryIcon: ImageRes.operaHistory1,
    buttonRightList: [],
  },
};
