export default [
  {
    path: '/user',
    component: '../layouts/UserLayout',
    routes: [
      {
        name: 'login',
        path: '/user/login',
        component: './User/login',
      },
      { path: '/404', component: './404' },
    ],
  },
  {
    path: '/', component: '../layouts/BasicLayout',
    routes: [
      { path: '/', component: '@/pages/index' },
      { path: '/powerDistribution', component: '@/pages/PowerDistribution/index' }, // 变配电
      { path: '/photovoltaic/crystalBall', component: '@/pages/CrystalBall/index' }, // 光伏场站监控
      { path: "/photovoltaic/Centralized", component: "@/pages/Centralized/index" }, // 风电场站集控
      { path: "/photovoltaic/PvControl", component: "@/pages/PhotovoltaicPV/index" }, // 光伏集控
      { path: "/EnergyStorageHistoryData", component: "@/pages/EnergyHistoricalData/index" }, // 储能历史记录
      { path: "/EnergyStorageDeviceMonitoring", component: "@/pages/EnergyScreenMonitoring/index" }, // 储能设备监控
      { path: "/EnergyStorageRemoteControl", component: "@/pages/EnergyRemoteControl/index" }, // 储能远程控制
      { path: '/404', component: './404' },
    ],
  },
  { path: '/404', component: './404' },
]
