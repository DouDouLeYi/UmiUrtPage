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
        title: '变配电配置',
        component: '@/pages/Diagram/index',
      },
      {
        path: '/BiomassPower',
        title: '生物质发电',
        component: '@/pages/BiomassPowerTopology',
      },
      {
        path: '/candy/draw',
        title: '画图',
        component: '@/pages/Sugar/index',
      },
      {
        path: '/candy/preview',
        component: '@/pages/Sugar/preview',
      },
      {
        path: '/candy/primitives',
        title: '封装图元',
        component: '@/pages/Sugar/candyPackage',
      },
      {
        path: '/candy/unit',
        title: '封装单元',
        component: '@/pages/Sugar/candyPackage',
      },
      {
        path: '/Journal',
        component: '@/pages/Journal',
        title: '页面自定义',
      },
      { path: '/404', component: './404' },
    ],
  },
  { path: '/404', component: './404' },
];
