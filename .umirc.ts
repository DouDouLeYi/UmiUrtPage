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
      href: 'https://at.alicdn.com/t/font_3325292_srmofsbvibm.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/font_2411184_7sppz4phh93.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/font_3325152_03o15e5z3pn8.css',
    },
    {
      rel: 'stylesheet',
      type: 'text/css',
      charset: 'utf-8',
      href: 'https://at.alicdn.com/t/font_3353895_05jwo9sel9fc.css',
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
        react: 'React',
        'react-dom': 'ReactDOM',
        echarts: 'echarts',
      }
    : {},
  scripts: IS_PRODUCTION
    ? [
        'https://static-pre.gw-greenenergy.com/react.production.min.js',
        'https://static-pre.gw-greenenergy.com/react-dom.production.min.js',
        'https://static-pre.gw-greenenergy.com/react-router-dom.min.js',
        'https://static-pre.gw-greenenergy.com/echarts.min.js',
      ]
    : [],
});
