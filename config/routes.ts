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
      { path: '/404', component: './404' },
    ],
  },
  { path: '/404', component: './404' },
]
