import POSITIONICON from '@/assets/img/crystalBall/position.svg';
import NB_DL1 from '@/assets/img/crystalBall/NBQ/NB_DL1.svg';
import NB_DL2 from '@/assets/img/crystalBall/NBQ/NB_DL2.svg';
import NB_DL3 from '@/assets/img/crystalBall/NBQ/NB_DL3.svg';
import NB_DL4 from '@/assets/img/crystalBall/NBQ/NB_DL4.svg';
import NB_DL5 from '@/assets/img/crystalBall/NBQ/NB_DL5.svg';
import NB_DL6 from '@/assets/img/crystalBall/NBQ/NB_DL6.svg';
import NB_DL7 from '@/assets/img/crystalBall/NBQ/NB_DL7.svg';

const NBQ_DL = [NB_DL1, NB_DL2, NB_DL3, NB_DL4, NB_DL5, NB_DL6, NB_DL7];

import NB_DY1 from '@/assets/img/crystalBall/NBQ/NB_DY1.svg';
import NB_DY2 from '@/assets/img/crystalBall/NBQ/NB_DY2.svg';
import NB_DY3 from '@/assets/img/crystalBall/NBQ/NB_DY3.svg';
import NB_DY4 from '@/assets/img/crystalBall/NBQ/NB_DY4.svg';
import NB_DY5 from '@/assets/img/crystalBall/NBQ/NB_DY5.svg';
import NB_DY6 from '@/assets/img/crystalBall/NBQ/NB_DY6.svg';
import NB_DY7 from '@/assets/img/crystalBall/NBQ/NB_DY7.svg';

const NBQ_DY = [NB_DY1, NB_DY2, NB_DY3, NB_DY4, NB_DY5, NB_DY6, NB_DY7];

import HL_DL1 from '@/assets/img/crystalBall/HLX/HL_DL1.svg';
import HL_DL2 from '@/assets/img/crystalBall/HLX/HL_DL2.svg';
import HL_DL3 from '@/assets/img/crystalBall/HLX/HL_DL3.svg';
import HL_DL4 from '@/assets/img/crystalBall/HLX/HL_DL4.svg';
import HL_DL5 from '@/assets/img/crystalBall/HLX/HL_DL5.svg';
import HL_DL6 from '@/assets/img/crystalBall/HLX/HL_DL6.svg';
import HL_DL7 from '@/assets/img/crystalBall/HLX/HL_DL7.svg';

const HLX_DL = [HL_DL1, HL_DL2, HL_DL3, HL_DL4, HL_DL5, HL_DL6, HL_DL7];

import HL_DY1 from '@/assets/img/crystalBall/HLX/HL_DY1.svg';
import HL_DY2 from '@/assets/img/crystalBall/HLX/HL_DY2.svg';
import HL_DY3 from '@/assets/img/crystalBall/HLX/HL_DY3.svg';
import HL_DY4 from '@/assets/img/crystalBall/HLX/HL_DY4.svg';
import HL_DY5 from '@/assets/img/crystalBall/HLX/HL_DY5.svg';
import HL_DY6 from '@/assets/img/crystalBall/HLX/HL_DY6.svg';
import HL_DY7 from '@/assets/img/crystalBall/HLX/HL_DY7.svg';

const HLX_DY = [HL_DY1, HL_DY2, HL_DY3, HL_DY4, HL_DY5, HL_DY6, HL_DY7];

import NBQ_ERROR from '@/assets/img/crystalBall/NBQ/NB_ERROR.svg';
import NBQ_PLAN from '@/assets/img/crystalBall/NBQ/NB_PLAN.svg';
import NBQ_WAIT from '@/assets/img/crystalBall/NBQ/NB_WAIT.svg';
import NBQ_BREAK from '@/assets/img/crystalBall/NBQ/NB_BREAK.svg';
import HLX_ERROR from '@/assets/img/crystalBall/HLX/HL_ERROR.svg';
import HLX_PLAN from '@/assets/img/crystalBall/HLX/HL_PLAN.svg';
import HLX_WAIT from '@/assets/img/crystalBall/HLX/HL_WAIT.svg';
import HLX_BREAK from '@/assets/img/crystalBall/HLX/HL_BREAK.svg';
//
const VOLTAGE_COLOR = [
  '234,247,255',
  '194,227,252',
  '188,215,236',
  '135,170,208',
  '112,153,197',
  '95,128,183',
  '35,83,152',
  '11,73,162',
  '2,60,143',
  '0,48,118',
];
const ELECTRICITY_COLOR = [
  '221,255,194',
  '211,246,184',
  '183,229,148',
  '109,179,63',
  '78,154,118',
  '0,132,88',
  '0,113,61',
  '0,98,53',
  '0,91,50',
  '0,68,37',
];

const NAMEARR = ['设备名称', '设备编号', '有功功率', '电流', '电压'];
const SORTARR = ['升序', '降序'];

const TIPDATA = [
  { type: 'powerActive', name: '功率' },
  { type: 'electricCurrent', name: '电流' },
  { type: 'voltage', name: '电压' },
  { type: 'pvAssetName', name: '名称' },
  { type: 'assetNum', name: '设备编号' },
];

import dianliu1 from '@/assets/img/crystalBall/dianliu1.png';
import dianliu2 from '@/assets/img/crystalBall/dianliu2.png';
import dianya1 from '@/assets/img/crystalBall/dianya1.png';
import dianya2 from '@/assets/img/crystalBall/dianya2.png';

const ALL_msg = [
  { type: 'cumulativeEnergy', name: '累计发电量(kWh)' },
  {
    type: 'electricCurrent',
    name: '电流(A)',
    ifProgress: true,
    img: [dianliu1, dianliu2],
  },
  {
    type: 'voltage',
    name: '电压(V)',
    ifProgress: true,
    img: [dianya1, dianya2],
  },
  { type: 'frequency', name: '频率(Hz)' },
];
const GF_msg = [
  { type: 'factory', name: '厂家' },
  { type: 'model', name: '型号' },
  { type: 'ratedPower', name: '额定功率(kW)' },
  { type: 'installTime', name: '安装日期' },
];
const GF_data = [
  { type: 'powerActive', name: '有功功率(kW)' },
  {
    type: 'electricCurrent',
    name: '电流(A)',
    ifProgress: true,
    img: [dianliu1, dianliu2],
  },
  {
    type: 'voltage',
    name: '电压(V)',
    ifProgress: true,
    img: [dianya1, dianya2],
  },
];
const NB_data = [
  { type: 'powerActive', name: '有功功率(kW)' },
  { type: 'lightIntensity', name: '光照强度(W/m²)' },
  { type: 'dailyEnergy', name: '日发电(kWh)' },
  { type: 'cumulativeEnergy', name: '累计发电量(kWh)' },
  {
    type: 'electricCurrent',
    name: '电流(A)',
    ifProgress: true,
    img: [dianliu1, dianliu2],
  },
  {
    type: 'voltage',
    name: '电压(V)',
    ifProgress: true,
    img: [dianya1, dianya2],
  },
  { type: 'frequency', name: '频率(Hz)' },
  { type: 'temperature', name: '温度(℃)' },
];
const NB_msg = [
  { type: 'factory', name: '厂家' },
  { type: 'model', name: '型号' },
  { type: 'ratedPower', name: '额定功率(kW)' },
  { type: 'installTime', name: '安装日期' },
];

const HL_data = [
  { type: 'powerActive', name: '有功功率(kW)' },
  {
    type: 'electricCurrent',
    name: '电流(A)',
    ifProgress: true,
    img: [dianliu1, dianliu2],
  },
  {
    type: 'voltage',
    name: '电压(V)',
    ifProgress: true,
    img: [dianya1, dianya2],
  },
  { type: 'temperature', name: '温度(℃)' },
];
const HL_msg = [
  { type: 'factory', name: '厂家' },
  { type: 'model', name: '型号' },
  { type: 'ratedPower', name: '额定功率(kW)' },
  { type: 'installTime', name: '安装日期' },
];

const ELECTRICITY_NUM = [2, 4, 6, 8, 10, 12, 14, 16, 18, ''];

const VOLTAGE_NUM = [100, 200, 300, 400, 500, 600, 700, 800, 900, ''];
const WEATHER_msg = [
  { type: 'sunshineDuration', name: '日照时长' },
  { type: 'weather', name: '天气' },
  { type: 'temperature', name: '温度(℃)' },
  { type: 'windSpeed', name: '风速(m/s)' },
];

const SELECTSHOW = {
  电流数值: { view: true, showNum: true },
  电流视图: { view: true, showNum: false },
  电压数值: { view: false, showNum: true },
  电压视图: { view: false, showNum: false },
};

const BUTTON = [
  { name: 'normal', background: '#219653', text: '发电', apiname: 'runCount' },
  { name: 'error', background: '#EB5757', text: '告警', apiname: 'badCount' },
  { name: 'plan', background: '#F2994A', text: '计划停机', apiname: 'planShutdownCount' },
  { name: 'await', background: '#A57CDB', text: '待机', apiname: 'standbyCount' },
  { name: 'break', background: '#BDBDBD', text: '通讯中断', apiname: 'interruptCount' },
];

export const _diffMenuHandler = (val, tarr2) => {
  val.forEach((item) => {
    if (item.label === '场站') {
      tarr2.push(item);
    } else if (item.children && item.children.length > 0) {
      _diffMenuHandler(item.children, tarr2);
    }
  });
};

export {
  NBQ_DL,
  NBQ_DY,
  HLX_DL,
  HLX_DY,
  VOLTAGE_COLOR,
  ELECTRICITY_COLOR,
  NAMEARR,
  SORTARR,
  NBQ_ERROR,
  NBQ_PLAN,
  NBQ_WAIT,
  NBQ_BREAK,
  HLX_ERROR,
  HLX_PLAN,
  HLX_WAIT,
  HLX_BREAK,
  TIPDATA,
  ALL_msg,
  GF_msg,
  NB_data,
  NB_msg,
  ELECTRICITY_NUM,
  VOLTAGE_NUM,
  WEATHER_msg,
  HL_data,
  HL_msg,
  SELECTSHOW,
  POSITIONICON,
  GF_data,
  BUTTON,
};
