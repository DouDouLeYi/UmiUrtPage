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
    path: '/',
    component: '../layouts/UserLayout',
    title: '业务页面',
    routes: [
      { path: '/', component: './Dashboard' },
      {
        path: '/powerDistributionConfig',
        title: '接线图配置',
        component: '@/pages/Diagram/index',
      },
      {
        path: '/BiomassPower',
        title: '生物质发电',
        component: '@/pages/BiomassPowerTopology',
      },
      {
        path: '/WasteToEnergy',
        title: '垃圾发电',
        component: '@/pages/BiomassPowerTopology',
      },
      {
        path: '/candy/preview',
        component: '@/pages/Sugar/preview',
      },
      {
        path: '/Journal',
        component: '@/pages/Journal',
        title: '页面自定义',
      },
      /* {
        path: '/LoadSideEnergyCenter',
        component: './LoadSideEnergyCenter',
        title: '负荷侧能源运营中心',
      },
      {
        path: '/pvStatisticsQuery/Cloudmonitor',
        component: './LoadSideEnergyCenter',
        title: '云集控新大屏',
      },
      {
        path: '/EnergyStorageScreenMonitor',
        component: './LoadSideEnergyCenter',
        title: '储能大屏',
      }, */
      { path: '/GreenCertifiCenter', component: './GreenCertifiCenter', title: '金风绿证大屏' },
      {
        path: '/GtzzEnergyCenter',
        component: './GtzzEnergyCenter',
        title: '国天绿色能源产业数字化平台',
      },
      {
        path: '/mars3D',
        component: '@/pages/Mars3D',
        title: '3D',
      },
      {
        path: '/L7GaodeMap',
        component: '@/pages/L7GaodeMap',
        title: '高德整合L7',
      },
      { path: '/404', component: './404' },
    ],
  },
  { path: '/404', component: './404' },
];
