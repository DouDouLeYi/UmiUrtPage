import { defineConfig } from 'umi';
const packageName = require('./package.json').name;
import routes from './config/routes';
import proxy from './config/proxy';
import { webpackPlugin } from './config/webpackPlugin';

const { NODE_ENV, TERMINAL_ENV, CLIENT_ENV } = process.env;

const IS_PRODUCTION = NODE_ENV === 'production';

export default defineConfig({
  qiankun: {
    slave: {},
  },
  antd: {},
  dva: {
    hmr: true,
  },
  title: false,
  locale: {
    default: 'zh-CN',
    antd: true,
    baseNavigator: true,
  },
  define: {
    TERMINAL_ENV: TERMINAL_ENV || 'SUB',
    CLIENT_ENV: CLIENT_ENV,
    'process.env.CLIENT_ENV': CLIENT_ENV,
  },
  alias: {
    '#': '/src/tool',
  },
  ignoreMomentLocale: true,
  mountElementId: `${packageName}`,
  routes,
  proxy,
  base: `/saas/child/${packageName}`,
  hash: true,
  publicPath: `/saas/child/${packageName}/`, //这里打包地址都要基于主应用的中注册的entry值
  fastRefresh: {},
  inlineLimit: 3000,
  webpack5: {},
  dynamicImport: {
    loading: '@/components/PageLoading/index',
  },
  links: [
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://static.gw-greenenergy.com/typeface/style/iconfont.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://static.gw-greenenergy.com/typeface/style/libs/iconfont.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://static.gw-greenenergy.com/typeface/style/topology/iconfont.css',
    },
    /* 
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/font_1331132_g7tv7fmj6c9.css', //    <!-- 通用图标 -->
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/c/font_2030495_fvd79jmq3oi.css', // <!-- topology-2d -->
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/c/font_2395018_eww633n0bbm.css', //  <!-- 国家电网 -->
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/font_2073009_teagntehxt.css', //  <!-- 电气 -->
    },
    */
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/font_2030495_lggkobhgfy.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/c/font_3325292_uzn6spk5djm.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/c/font_2411184_1pc80edzulq.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/c/font_3325152_9i2qnh9lssr.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/font_3353895_dbvgnkns4k7.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/font_2395018_nng9x1qhat.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'http://mars3d.cn/lib/Cesium/Widgets/widgets.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'http://mars3d.cn/lib/mars3d/mars3d.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'http://mars3d.cn/temp/css/divGraphic.css',
    },
  ],
  runtimePublicPath: true,
  // chunks:['vendors', 'umi',],
  esbuild: {},
  outputPath: `/${packageName}`,
  // chainWebpack:webpackPlugin
  externals: IS_PRODUCTION
    ? {
        jspdf: 'jspdf',
        echarts: 'echarts',
      }
    : {},
  scripts: IS_PRODUCTION
    ? [
        'var isHasEchart= false;' +
          'document.getElementsByTagName("script").' +
          'forEach(m=>{if(m.src==="https://static-pre.gw-greenenergy.com/echarts.min.js")' +
          '{isHasEchart=true;}});' +
          'if(!isHasEchart){' +
          "    const script = document.createElement('script');\n" +
          '    script.src = "https://static-pre.gw-greenenergy.com/echarts.min.js"\n' +
          "    script.type = 'text/javascript';\n" +
          '    document.body.appendChild(script);\n' +
          '}',
      ]
    : [
        'http://mars3d.cn/lib/Cesium/Cesium.js',
        'http://mars3d.cn/lib/turf/turf.min.js',
        'http://mars3d.cn/lib/mars3d/mars3d.js',
      ],
});
