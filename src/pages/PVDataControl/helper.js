import { ImageRes } from '@/assets/img/PVDataControl';

// 基础配置
export const menuCodeConfigModal = {
  HistoryDataQuery: {
    id: 'G0001',
    rightTit: '风机列表',
    isFooterButton: true, // 底部是否有button
    filterSidebar: {
      // 左侧
      isCheck: true, // 筛选是否有复选框
      isTreeHeader: true, // 是否保留tree组件的title
      isTreeFooter: true, // 是否保留tree组件的footer
      isTreeHeightAuto: true, // tree组件的高度是否自适应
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
  nbq: {
    id: 'G0001',
    leftTit: '远程控制',
    rightTit: '风机列表',
    isFooterButton: true,
    filterSidebar: {
      isCheck: true, // 左侧筛选是否有复选框
      isTreeHeader: true, // 是否保留tree组件的title
      isTreeFooter: true, // 是否保留tree组件的footer
      isTreeHeightAuto: true, // tree组件的高度是否自适应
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
  syz: {
    id: 'G0001',
    leftTit: '远程控制',
    rightTit: '一次接线图',
    isFooterButton: false,
    filterSidebar: {
      isCheck: false, // 左侧筛选是否有复选框
      isTreeHeader: true, // 是否保留tree组件的title
      isTreeFooter: true, // 是否保留tree组件的footer
      isTreeHeightAuto: true, // tree组件的高度是否自适应
      isFooter: true, // 是否保留底部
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
