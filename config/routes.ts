export default [
  {
    path: '/user',
    component: '../layouts/UserLayout',
    title: '登录页',
    routes: [
      {
        name: 'login',
        path: '/user/login',
        title: '登录',
        component: './User/login',
      },
      { path: '/404', component: './404' },
    ],
  },
  {
    path: '/powerDistributionConfig',
    component: '../layouts/SugarLayout',
    title: '一次接线图',
    routes: [
      {
        path: '/powerDistributionConfig',
        title: '变配电配置',
        component: '@/pages/TransformerDistribution/index',
      },
      {
        path: '/powerDistributionConfig/draw',
        title: '画图',
        component: '@/pages/Sugar/index',
      },
      {
        path: '/powerDistributionConfig/preview',
        component: '@/pages/Sugar/preview',
      },
      { path: '/404', component: './404' },
    ],
  },
  {
    path: '/',
    component: '../layouts/BasicLayout',
    title: '业务页面',
    routes: [
      { path: '/', component: '@/pages/index' },
      { path: '/dashboard', component: './Dashboard' },
      { path: '/powerDistribution', component: '@/pages/PowerDistribution/index', title: '变配电' }, // 变配电
      {
        path: '/photovoltaic/crystalBall',
        component: '@/pages/OldCrystalBall/index',
        title: '光伏场站监控',
      }, // 光伏场站监控
      {
        path: '/photovoltaic/PVMonitor',
        component: '@/pages/CrystalBall/index',
        title: '光伏场站监控',
      }, // 光伏场站监控
      {
        path: '/photovoltaic/Centralized',
        component: '@/pages/Centralized/index',
        title: '风电场站集控',
      }, // 风电场站集控
      {
        path: '/photovoltaic/PvControl',
        component: '@/pages/PhotovoltaicPV/index',
        title: '光伏集控',
      }, // 光伏集控
      {
        path: '/EnergyStorageHistoryData',
        component: '@/pages/EnergyHistoricalData/index',
        title: '储能历史记录',
      }, // 储能历史记录
      {
        path: '/EnergyStorageDeviceMonitoring',
        component: '@/pages/EnergyScreenMonitoring/index',
        title: '储能设备监控',
      }, // 储能设备监控
      {
        path: '/EnergyStorageRemoteControl',
        component: '@/pages/EnergyRemoteControl/index',
        title: '储能远程控制',
      }, // 储能远程控制
      {
        path: '/photovoltaic/StationMonitor',
        component: '@/pages/CentralizedControl/index',
        title: '风电场站集控',
      }, // 风电场站集控
      {
        path: '/photovoltaic/CenterMonitor',
        component: '@/pages/CentralizedControl/index',
        title: '集中监控',
      }, // 集中监控
      {
        path: '/PeakValley',
        component: '@/pages/PeakValley/index',
        title: '尖峰平谷时段配置',
      }, // 尖峰平谷时段配置
      {
        path: '/TaskCalendar',
        component: '@/pages/TaskCalendar',
        title: '任务日历',
      }, // 任务日历
      { path: '/404', component: './404' },
    ],
  },
  { path: '/404', component: './404' },
];
