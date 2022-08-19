import { ModalCon } from '@/pages/PVDataControl/SecondPage/Modal/index';
import { checkUserNamePasswd, boosterStationrVerify } from '@/services/PVDataControl';
import { HttpCode } from '#/utils/contacts';

/**
 * type input 右侧Com
 * label input 左侧名称
 *
 * name input 类型（number、password、text）
 * dataKey input 数据key
 * isInspect input 输入的数据是否需要检查
 * showFormList 表单要展示的内容
 * @type {{infoSuccess: [{name: string, label: string, type: string},{name: string, label: string, type: string}], infoSuccessInspect: [{dataKey: string, name: string, label: string, placeholder: string, type: string},{dataKey: string, name: string, label: string, placeholder: string, type: string, maxLength: number}], defaultForm: [{name: string, label: string, type: string},{name: string, label: string, placeholder: string, type: string}]}}
 */
const defaultFormList = [
  {
    type: 'text',
    label: '用户名',
    dataKey: 'username',
  },
  {
    type: 'input',
    name: 'password',
    label: '密码',
    placeholder: '请输入密码',
    dataKey: 'password',
    isInspect: true,
    rulesInspectFun: async (val = '') => {
      if (!val) {
        return { status: 0, msg: '请输入密码', code: 'password' };
      }
      let res = await checkUserNamePasswd({ passWord: val });
      if (res?.statusCode === HttpCode.SUCCESS) {
        return { status: 1, msg: '请输入密码', code: 'password' };
      }
      return { status: 0, msg: '密码输入错误，请重新输入', code: 'password' };
    },
  },
];
export const formModal = {
  Restoration: defaultFormList,
  Stop: defaultFormList,
  Start: defaultFormList,
  Astrict: defaultFormList,
  OPENING: defaultFormList,
  CLOSING: defaultFormList,
  infoSuccessInspect: [
    {
      type: 'input',
      name: 'number',
      label: '限功率值',
      placeholder: '请输入限功率值',
      dataKey: 'xgl',
      isInspect: true,
      max: 10000,
      min: 0,
      precision: 2,
      showFormList: ['Astrict'],
      rulesInspectFun: async (val = '') => {
        if (!String(val)) return { status: 0, msg: '请输入限功率值', code: 'xgl' };
        return new Promise((resolve) => {
          resolve({ status: 1, msg: '请输入限功率值', code: 'xgl' });
        });
      },
    },
    {
      type: 'input',
      name: 'text',
      label: '调度编号',
      placeholder: '请输入调度编号',
      dataKey: 'ddbh',
      isInspect: true,
      maxLength: 100,
      showFormList: ['OPENING', 'CLOSING'],
      rulesInspectFun: async (val = '', obj = {}) => {
        if (!val) return { status: 0, msg: '请输入调度编号', code: 'ddbh' };
        let res = await boosterStationrVerify({
          assetCode: val,
          assetNum: obj?.data?.assetnum ?? '',
        });
        if (res?.statusCode === HttpCode.SUCCESS) {
          return { status: 1, msg: '请输入调度编号', code: 'ddbh' };
        }
        return {
          status: 0,
          msg: res?.message || '输入的调度编号与选择的控制设备不一致。请重新输入',
          code: 'ddbh',
        };
      },
    },
    {
      type: 'input',
      name: 'text',
      label: '原因',
      placeholder: '请输入原因',
      dataKey: 'desc',
      maxLength: 100,
    },
  ],
  infoSuccess: [
    {
      type: 'text',
      label: '限功率值',
      showFormList: ['Astrict'],
      dataKey: 'xgl',
    },
    {
      type: 'text',
      label: '调度编号',
      showFormList: ['OPENING', 'CLOSING'],
      dataKey: 'ddbh',
    },
    {
      type: 'text',
      label: '原因',
      dataKey: 'desc',
    },
  ],
};

/**
 * nextModalCode 下个要展示的modal
 * submitFormData 表单需要做必填的项目
 * @type {{Astrict: {getComFun: (function(*)), code: string, submitFormData: string[], nextModalCode: string, title: string, isSubmitBtn: boolean}, Restoration: {getComFun: (function(*)), code: string, submitFormData: string[], nextModalCode: string, title: string, isSubmitBtn: boolean, showFormList: string[]}, Stop: {getComFun: (function(*)), code: string, submitFormData: string[], nextModalCode: string, title: string, isSubmitBtn: boolean, showFormList: string[]}, Start: {getComFun: (function(*)), code: string, submitFormData: string[], nextModalCode: string, title: string, isSubmitBtn: boolean, showFormList: string[]}, infoSuccess: {getComFun: (function(*)), code: string, title: string, isSubmitBtn: boolean}, infoSuccessInspect: {getComFun: (function(*)), code: string, nextModalCode: string, title: string, isSubmitBtn: boolean}}}
 */
export const alertModalContainer = (menuCode = '') => {
  return {
    Restoration: {
      code: 'Restoration',
      isSubmitBtn: true,
      title: '用户信息确认',
      name: '复位',
      nextModalCode: 'infoSuccessInspect',
      submitFormData: ['password'],
      getComFun: (props) => <ModalCon {...props} />,
    },
    Stop: {
      code: 'Stop',
      isSubmitBtn: true,
      title: '用户信息确认',
      name: '停机',
      nextModalCode: 'infoSuccessInspect',
      submitFormData: ['password'],
      getComFun: (props) => <ModalCon {...props} />,
    },
    Start: {
      code: 'Start',
      isSubmitBtn: true,
      title: '用户信息确认',
      name: '启动',
      nextModalCode: 'infoSuccessInspect',
      submitFormData: ['password'],
      getComFun: (props) => <ModalCon {...props} />,
    },
    Astrict: {
      code: 'Astrict',
      isSubmitBtn: true,
      title: '用户信息确认',
      name: '限功率运行',
      nextModalCode: 'infoSuccessInspect',
      submitFormData: ['password', 'xgl'],
      getComFun: (props) => <ModalCon {...props} />,
    },
    CLOSING: {
      code: 'CLOSING',
      isSubmitBtn: true,
      title: '用户信息确认',
      name: '合闸',
      nextModalCode: 'infoSuccessInspect',
      submitFormData: ['password', 'ddbh'],
      getComFun: (props) => <ModalCon {...props} />,
    },
    OPENING: {
      code: 'OPENING',
      isSubmitBtn: true,
      title: '用户信息确认',
      name: '分闸',
      nextModalCode: 'infoSuccessInspect',
      submitFormData: ['password', 'ddbh'],
      getComFun: (props) => <ModalCon {...props} />,
    },

    infoSuccessInspect: {
      code: 'infoSuccessInspect',
      isSubmitBtn: true,
      title: menuCode === 'BoosterStationControl' ? '设备核实' : '信息确认检查',
      nextModalCode: 'infoSuccess',
      isShowTip: !(menuCode === 'BoosterStationControl'),
      getComFun: (props) => <ModalCon {...props} />,
    },
    infoSuccess: {
      code: 'infoSuccess',
      isSubmitBtn: false,
      title: '信息确认',
      isShowTip: true,
      getComFun: (props) => <ModalCon {...props} />,
    },
  };
};
