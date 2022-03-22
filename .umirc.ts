import { defineConfig } from 'umi';
const packageName = require('./package.json').name;
import routes from "./config/routes";
import proxy from "./config/proxy";
import {webpackPlugin} from "./config/webpackPlugin";

const { NODE_ENV, TERMINAL_ENV, CLIENT_ENV } = process.env;

const IS_PRODUCTION =  NODE_ENV === 'production';

export default defineConfig({
  qiankun: {
    slave: {
    },
  },
  antd:{},
  dva: {
    hmr: true,
  },
  title: false,
  locale: {
    default: 'zh-CN',
    antd: true,
    baseNavigator: true,
  },
  define:{
    TERMINAL_ENV:TERMINAL_ENV||"SUB",
    CLIENT_ENV:CLIENT_ENV,
    "process.env.CLIENT_ENV": CLIENT_ENV
  },
  alias: {
    "#": '/src/tool',
  },
  ignoreMomentLocale: true,
  mountElementId:`${packageName}`,
  routes,
  proxy,
  base:`/saas/child/${packageName}`,
  hash:true,
  publicPath: `/saas/child/${packageName}/`, //这里打包地址都要基于主应用的中注册的entry值
  fastRefresh: {},
  inlineLimit:3000,
  webpack5:{},
  dynamicImport: {
    loading: '@/components/PageLoading/index',
  },
  runtimePublicPath:true,
  // chunks:['vendors', 'umi',],
  esbuild: {},
  outputPath: `/${packageName}`,
  // chainWebpack:webpackPlugin
  externals:IS_PRODUCTION?{
    'jspdf':'jspdf',
    'react': 'React',
    'react-dom': 'ReactDOM',
    'echarts':'echarts'
  }:{},
  scripts:IS_PRODUCTION?["if(!window.__POWERED_BY_QIANKUN__){const scripts = [\n" +
  "    'https://static-pre.gw-greenenergy.com/react.production.min.js',\n" +
  "    'https://static-pre.gw-greenenergy.com/react-dom.production.min.js',\n" +
  "    'https://static-pre.gw-greenenergy.com/react-router-dom.min.js',\n" +
  "  ];\n" +
  "  scripts.forEach((m) => {\n" +
  "    const script = document.createElement('script');\n" +
  "    script.src = m;\n" +
  "    script.type = 'text/javascript';\n" +
  "    document.body.appendChild(script);\n" +
  "  });}","https://static-pre.gw-greenenergy.com/echarts.min.js"]:[]
});
