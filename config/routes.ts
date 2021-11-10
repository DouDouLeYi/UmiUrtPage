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
      { path: '/main', component: '@/pages/PowerDistribution/index' },
      { path: '/404', component: './404' },
    ],
  },
  { path: '/404', component: './404' },
]
