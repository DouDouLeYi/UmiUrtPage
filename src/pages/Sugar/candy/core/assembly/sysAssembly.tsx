import { toolsHelper } from './helper';
import TianRunList from './tianrun';
// import resistance from '@/assets/img/Sugar/resistance.png';
// import capacitor from '@/assets/img/Sugar/capacitor.png';
// import circuit from '@/assets/img/Sugar/circuit.png';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { commonAttr, layoutOptions, borderLayoutOptions, justifyContentOptions } from './helper';
import { pvAsset } from './pv';

const SysAssems = [
  {
    name: '天润电气组件',
    code: 'tianrun',
    expand: true,
    list: [],
  },
  {
    name: '常用组件',
    code: 'basis',
    expand: true,
    list: [
      {
        name: 'line',
        icon: 'icon-line',
        data: {
          text: '',
          anchors: [
            { x: 0, y: 0.5 },
            { x: 1, y: 0.5 },
          ],
          rect: {
            width: 200,
            height: 60,
          },
          name: 'line',
        },
      },
      {
        name: 'text',
        icon: 'icon-text',
        data: {
          text: '天润',
          rect: {
            width: 160,
            height: 30,
          },
          name: 'text',
        },
      },
      {
        name: 'image',
        icon: 'icon-image-preview',
        iconFamily: 'schemaform',
        isNotComponent: true,
        data: {
          text: '',
          rect: {
            width: 320,
            height: 180,
          },
          name: 'image',
          image:
            'https://gimg2.baidu.com/image_search/src=http%3A%2F%2Fimg.jj20.com%2Fup%2Fallimg%2F4k%2Fs%2F02%2F2109242332225H9-0-lp.jpg&refer=http%3A%2F%2Fimg.jj20.com&app=2002&size=f9999,10000&q=a80&n=0&g=0n&fmt=jpeg?sec=1648884150&t=c21fe9a25045142443384b50fd94fb6f',
        },
      },
      {
        name: '视频/网页',
        icon: 'icon-pc',
        isNotComponent: true,
        data: {
          rect: {
            width: 700,
            height: 300,
          },
          paddingLeft: 10,
          paddingRight: 10,
          paddingTop: 10,
          paddingBottom: 10,
          iframe: 'http://www.tianrun.cn/',
          // strokeStyle: 'transparent',
          name: 'iframe',
        },
      },
      ...TianRunList,
      {
        name: 'image',
        icon: 'icon-image-preview',
        iconFamily: 'schemaform',
        isNotComponent: true,
        data: {
          text: '',
          rect: {
            width: 50,
            height: 50,
          },
          name: '电阻',
          image: `${(window as any).publicPath ?? '/'}Sugar/resistance.png`,
        },
      },
      {
        name: 'image',
        icon: 'icon-image-preview',
        iconFamily: 'schemaform',
        isNotComponent: true,
        data: {
          text: '',
          rect: {
            width: 40,
            height: 70,
          },
          name: '电容',
          image: `${(window as any).publicPath ?? '/'}Sugar/capacitor.png`,
        },
      },
      {
        name: 'image',
        icon: 'icon-image-preview',
        iconFamily: 'schemaform',
        isNotComponent: true,
        data: {
          text: '',
          rect: {
            width: 50,
            height: 50,
          },
          name: '电路',
          image: `${(window as any).publicPath ?? '/'}Sugar/circuit.png`,
        },
      },
    ],
  },
  {
    name: '国家电网图元规范',
    code: 'dianwangtuyuan',
    list: [],
  },
  {
    name: '电气工程常用字母和字符',
    code: 'dianqi',
    list: [],
  },
  {
    name: '国家电网常用字母和字符',
    code: 'dianwang',
    list: [],
  },
  {
    name: '基础形状',
    code: 'process',
    expand: true,
    list: [
      {
        name: 'beeline',
        icon: 'icon-line',
        data: {
          text: '',
          rect: {
            width: 200,
            height: 60,
          },
          name: 'beeline',
        },
      },
      {
        name: 'square',
        icon: 'icon-rect',
        data: {
          text: '正方形',
          rect: {
            width: 100,
            height: 100,
          },
          paddingLeft: 10,
          paddingRight: 10,
          paddingTop: 10,
          paddingBottom: 10,
          name: 'square',
        },
      },
      {
        name: 'rectangle',
        icon: 'icon-rectangle',
        data: {
          text: '圆角矩形',
          rect: {
            width: 200,
            height: 50,
          },
          paddingLeft: 10,
          paddingRight: 10,
          paddingTop: 10,
          paddingBottom: 10,
          borderRadius: 0.1,
          name: 'rectangle',
        },
      },
      {
        name: 'circle',
        icon: 'icon-circle',
        data: {
          text: '圆',
          rect: {
            width: 100,
            height: 100,
          },
          name: 'circle',
          textMaxLine: 1,
        },
      },
      {
        name: 'triangle',
        icon: 'icon-triangle',
        data: {
          text: '三角形',
          rect: {
            width: 100,
            height: 100,
          },
          name: 'triangle',
        },
      },
      {
        name: 'diamond',
        icon: 'icon-diamond',
        data: {
          text: '菱形',
          rect: {
            width: 100,
            height: 100,
          },
          name: 'diamond',
        },
      },
      {
        name: 'pentagon',
        icon: 'icon-pentagon',
        data: {
          text: '五边形',
          rect: {
            width: 100,
            height: 100,
          },
          name: 'pentagon',
        },
      },
      {
        name: 'hexagon',
        icon: 'icon-hexagon',
        data: {
          text: '六边形',
          rect: {
            width: 100,
            height: 100,
          },
          paddingTop: 10,
          paddingBottom: 10,
          name: 'hexagon',
        },
      },
      {
        name: 'pentagram',
        icon: 'icon-pentagram',
        data: {
          text: '五角星',
          rect: {
            width: 100,
            height: 100,
          },
          name: 'pentagram',
        },
      },
      {
        name: 'leftArrow',
        icon: 'icon-arrow-left',
        data: {
          text: '左箭头',
          rect: {
            width: 200,
            height: 100,
          },
          name: 'leftArrow',
        },
      },
      {
        name: 'rightArrow',
        icon: 'icon-arrow-right',
        data: {
          text: '右箭头',
          rect: {
            width: 200,
            height: 100,
          },
          name: 'rightArrow',
        },
      },
      {
        name: 'twowayArrow',
        icon: 'icon-twoway-arrow',
        data: {
          text: '双向箭头',
          rect: {
            width: 200,
            height: 100,
          },
          name: 'twowayArrow',
        },
      },
      {
        name: 'cloud',
        icon: 'icon-cloud',
        data: {
          text: '云',
          rect: {
            width: 100,
            height: 100,
          },
          name: 'cloud',
        },
      },
      {
        name: 'message',
        icon: 'icon-msg',
        data: {
          text: '消息框',
          rect: {
            width: 100,
            height: 100,
          },
          paddingLeft: 10,
          paddingRight: 10,
          paddingTop: 10,
          paddingBottom: 10,
          name: 'message',
        },
      },
      {
        name: 'file',
        icon: 'icon-file',
        data: {
          text: '文档',
          rect: {
            width: 80,
            height: 100,
          },
          paddingLeft: 10,
          paddingRight: 10,
          paddingTop: 10,
          paddingBottom: 10,
          name: 'file',
        },
      },
      {
        name: '开始/结束',
        icon: 'icon-flow-start',
        data: {
          text: '开始',
          rect: {
            width: 120,
            height: 40,
          },
          borderRadius: 0.5,
          name: 'rectangle',
        },
      },
      // {
      //   name: '流程',
      //   icon: 'icon-rectangle',
      //   data: {
      //     text: '流程',
      //     rect: {
      //       width: 120,
      //       height: 40,
      //     },
      //     name: 'rectangle',
      //   },
      // },
      // {
      //   name: '判定',
      //   icon: 'icon-diamond',
      //   data: {
      //     text: '判定',
      //     rect: {
      //       width: 120,
      //       height: 60,
      //     },
      //     name: 'diamond',
      //   },
      // },
      {
        name: '数据',
        icon: 'icon-flow-data',
        data: {
          text: '数据',
          rect: {
            width: 120,
            height: 50,
          },
          name: 'flowData',
        },
      },
      {
        name: '准备',
        icon: 'icon-flow-ready',
        data: {
          text: '准备',
          rect: {
            width: 120,
            height: 50,
          },
          name: 'hexagon',
        },
      },
      {
        name: '子流程',
        icon: 'icon-flow-subprocess',
        data: {
          text: '子流程',
          rect: {
            width: 120,
            height: 50,
          },
          name: 'flowSubprocess',
        },
      },
      {
        name: '数据库',
        icon: 'icon-db',
        data: {
          text: '数据库',
          rect: {
            width: 80,
            height: 120,
          },
          name: 'flowDb',
        },
      },
      {
        name: '文档',
        icon: 'icon-flow-document',
        data: {
          text: '文档',
          rect: {
            width: 120,
            height: 100,
          },
          name: 'flowDocument',
        },
      },
      {
        name: '内部存储',
        icon: 'icon-internal-storage',
        data: {
          text: '内部存储',
          rect: {
            width: 120,
            height: 80,
          },
          name: 'flowInternalStorage',
        },
      },
      {
        name: '外部存储',
        icon: 'icon-extern-storage',
        data: {
          text: '外部存储',
          rect: {
            width: 120,
            height: 80,
          },
          name: 'flowExternStorage',
        },
      },
      {
        name: '队列',
        icon: 'icon-flow-queue',
        data: {
          text: '队列',
          rect: {
            width: 100,
            height: 100,
          },
          name: 'flowQueue',
        },
      },
      {
        name: '手动输入',
        icon: 'icon-flow-manually',
        data: {
          text: '手动输入',
          rect: {
            width: 120,
            height: 80,
          },
          name: 'flowManually',
        },
      },
      {
        name: '展示',
        icon: 'icon-flow-display',
        data: {
          text: '展示',
          rect: {
            width: 120,
            height: 80,
          },
          name: 'flowDisplay',
        },
      },
      {
        name: '并行模式',
        icon: 'icon-flow-parallel',
        data: {
          text: '并行模式',
          rect: {
            width: 120,
            height: 50,
          },
          name: 'flowParallel',
        },
      },
      {
        name: '注释',
        icon: 'icon-flow-comment',
        data: {
          text: '注释',
          rect: {
            width: 100,
            height: 100,
          },
          name: 'flowComment',
        },
      },
      {
        name: 'cube',
        icon: 'icon-cube',
        data: {
          rect: {
            width: 50,
            height: 70,
          },
          is3D: true,
          z: 10,
          zRotate: 15,
          fillStyle: '#ddd',
          name: 'cube',
          icon: '\ue63c',
          iconFamily: 'topology',
          iconColor: '#777',
          iconSize: 30,
        },
      },
      {
        name: 'people',
        icon: 'icon-people',
        data: {
          rect: {
            width: 70,
            height: 100,
          },
          name: 'people',
        },
      },
      {
        name: '开始',
        icon: 'icon-inital',
        data: {
          text: '',
          rect: {
            width: 30,
            height: 30,
          },
          name: 'circle',
          fillStyle: '#555',
          strokeStyle: 'transparent',
        },
      },
      {
        name: '结束',
        icon: 'icon-final',
        data: {
          text: '',
          rect: {
            width: 30,
            height: 30,
          },
          name: 'activityFinal',
        },
      },
      // {
      //   name: '活动',
      //   icon: 'icon-action',
      //   data: {
      //     text: '活动',
      //     rect: {
      //       width: 120,
      //       height: 50,
      //     },
      //     borderRadius: 0.25,
      //     name: 'rectangle',
      //   },
      // },
      // {
      //   name: '决策/合并',
      //   icon: 'icon-diamond',
      //   data: {
      //     text: '决策',
      //     rect: {
      //       width: 120,
      //       height: 50,
      //     },
      //     name: 'diamond',
      //   },
      // },
      {
        name: '垂直泳道',
        icon: 'icon-swimlane-v',
        data: {
          text: '垂直泳道',
          rect: {
            width: 200,
            height: 500,
          },
          name: 'swimlaneV',
        },
      },
      {
        name: '水平泳道',
        icon: 'icon-swimlane-h',
        data: {
          text: '水平泳道',
          rect: {
            width: 500,
            height: 200,
          },
          name: 'swimlaneH',
        },
      },
      {
        name: '垂直分岔/汇合',
        icon: 'icon-fork-v',
        data: {
          text: '',
          rect: {
            width: 10,
            height: 150,
          },
          name: 'forkV',
          fillStyle: '#555',
          strokeStyle: 'transparent',
        },
      },
      {
        name: '水平分岔/汇合',
        icon: 'icon-fork',
        data: {
          text: '',
          rect: {
            width: 150,
            height: 10,
          },
          name: 'forkH',
          fillStyle: '#555',
          strokeStyle: 'transparent',
        },
      },
      {
        name: '生命线',
        icon: 'icon-lifeline',
        data: {
          text: '生命线',
          rect: {
            width: 150,
            height: 400,
          },
          name: 'lifeline',
        },
      },
      {
        name: '激活',
        icon: 'icon-focus',
        data: {
          text: '',
          rect: {
            width: 12,
            height: 200,
          },
          name: 'sequenceFocus',
        },
      },
      {
        name: '简单类',
        icon: 'icon-simple-class',
        data: {
          text: 'Topolgoy',
          rect: {
            width: 270,
            height: 200,
          },
          paddingTop: 40,
          font: {
            fontFamily: 'Arial',
            color: '#222',
            fontWeight: 'bold',
          },
          fillStyle: '#ffffba',
          strokeStyle: '#7e1212',
          name: 'simpleClass',
          list: [
            {
              text: '- name: string\n+ setName(name: string): void',
              name: 'text',
              paddingLeft: 10,
              paddingRight: 10,
              paddingTop: 10,
              paddingBottom: 10,
              rectInParent: {
                x: 0,
                y: 0,
                width: '100%',
                height: '100%',
                rotate: 0,
              },
              font: {
                fontFamily: 'Arial',
                color: '#222',
                textAlign: 'left',
                textBaseline: 'top',
              },
            },
          ],
        },
      },
      {
        name: '类',
        icon: 'icon-class',
        data: {
          text: 'Topolgoy',
          rect: {
            width: 270,
            height: 200,
          },
          paddingTop: 40,
          font: {
            fontFamily: 'Arial',
            color: '#222',
            fontWeight: 'bold',
          },
          fillStyle: '#ffffba',
          strokeStyle: '#7e1212',
          name: 'interfaceClass',
          list: [
            {
              text: '- name: string',
              name: 'text',
              paddingLeft: 10,
              paddingRight: 10,
              paddingTop: 10,
              paddingBottom: 10,
              rectInParent: {
                x: 0,
                y: 0,
                width: '100%',
                height: '50%',
                rotate: 0,
              },
              font: {
                fontFamily: 'Arial',
                color: '#222',
                textAlign: 'left',
                textBaseline: 'top',
              },
            },
            {
              text: '+ setName(name: string): void',
              name: 'text',
              paddingLeft: 10,
              paddingRight: 10,
              paddingTop: 10,
              paddingBottom: 10,
              rectInParent: {
                x: 0,
                y: '50%',
                width: '100%',
                height: '50%',
                rotate: 0,
              },
              font: {
                fontFamily: 'Arial',
                color: '#222',
                textAlign: 'left',
                textBaseline: 'top',
              },
            },
          ],
        },
      },
    ],
  },
  {
    name: '集控图标',
    code: 'control',
    list: [
      {
        name: '横线',
        icon: 'icon-line',
        data: {
          text: '',
          color: '#6CF9F9',
          lineWidth: 2,
          anchors: [
            { x: 0, y: 0.5 },
            { x: 1, y: 0.5 },
          ],
          rect: {
            width: 200,
            height: 60,
          },
          name: 'line',
        },
      },
      {
        name: '竖线',
        icon: 'icon-fork-v',
        data: {
          text: '',
          color: '#6CF9F9',
          lineWidth: 2,
          rotate: 90,
          anchors: [
            { x: 0, y: 0.5 },
            { x: 1, y: 0.5 },
          ],
          rect: {
            width: 200,
            height: 60,
          },
          name: 'line',
        },
      },
      {
        name: 'text',
        icon: 'icon-text',
        data: {
          text: '天润',
          rect: {
            width: 160,
            height: 30,
          },
          name: 'control-text',
        },
      },
      {
        name: '点位单位',
        icon: 'icon-list',
        type: 'tagUnitList',
        iconFamily: 'schemaform',
        isNotComponent: true,
        memberType: OPERATION_TYPE.DIAGRAM,
        data: {
          span: 6,
          disableInput: true,
          disableAnchor: true,
          lineWidth: 0,
          text: '',
          rect: {
            width: 100,
            height: 30,
          },
          name: 'tagUnit',
          data: {
            defaultValue: '1',
          },
        },
      },
      {
        name: '电池',
        icon: 'icon-a-Vector1',
        type: 'control',
        iconFamily: 'schemaform',
        data: {
          iconFamily: 'schemaform',
          disableInput: true,
          disableAnchor: true,
          text: '',
          rect: {
            width: 50,
            height: 200,
          },
          lineWidth: 2,
          color: 'transparent',
          name: 'battery',
          data: {
            deviceList: [
              {
                type: 'status',
                defaultValue: '1',
              },
              {
                type: 'power',
                defaultValue: '1',
              },
            ],
            assetType: 'battery',
            isHandle: true,
            value: 50,
            status: '充电',
          },
        },
      },
      {
        name: '终端',
        icon: 'icon-a-Group427318920',
        type: 'control',
        iconFamily: 'schemaform',
        data: {
          text: '',
          rect: {
            width: 50,
            height: 50,
          },
          name: 'terminal',
          color: 'transparent',
        },
      },
      {
        name: '风机',
        icon: 'icon-Vector',
        iconFamily: 'schemaform',
        data: {
          text: '',
          rect: {
            width: 50,
            height: 50,
          },
          color: 'transparent',
          name: 'windTurbine',
        },
      },
      {
        name: '光伏',
        icon: 'icon-photovoltaicIcon',
        iconFamily: 'schemaform',
        data: {
          text: '',
          rect: {
            width: 50,
            height: 50,
          },
          color: 'transparent',
          name: 'photovoltaicIcon',
        },
      },
      {
        name: '空调',
        icon: 'icon-conditioner',
        iconFamily: 'schemaform',
        data: {
          text: '',
          rect: {
            width: 50,
            height: 50,
          },
          color: 'transparent',
          name: 'conditioner',
        },
      },
      {
        name: '负荷',
        icon: 'icon-load',
        iconFamily: 'schemaform',
        data: {
          text: '',
          rect: {
            width: 50,
            height: 50,
          },
          name: 'load',
          color: 'transparent',
        },
      },
      {
        name: '开关/并网',
        icon: 'dianwang-a-fuhekaiguanfen',
        iconFamily: 'dw',
        data: {
          text: '',
          rect: {
            width: 50,
            height: 50,
          },
          name: 'switchGrid',
          color: 'transparent',
        },
      },
      {
        name: '并网点',
        icon: 'dianwang-a-fuhekaiguanfen',
        iconFamily: 'dw',
        data: {
          text: '',
          rect: {
            width: 50,
            height: 50,
          },
          name: 'gridConnectionPoint',
          color: 'transparent',
        },
      },
    ],
  },
  pvAsset,
];

const GOV_TYPE = {
  'icongudingshiduanluqi-duankai': 'breaker',
};

let __obj__ = {};
SysAssems.map((item) => {
  if (item.name === '天润电气组件') {
    toolsHelper.name.map((n: string, i: number) => {
      const otherObj = {};
      if (GOV_TYPE[toolsHelper.iconName[i]]) {
        // @ts-ignore
        otherObj.govType = GOV_TYPE[toolsHelper.iconName[i]];
      }
      __obj__ = {
        name: n,
        icon: toolsHelper.iconName[i],
        type: 'tianrun',
        data: {
          ...otherObj,
          rect: {
            width: 50,
            height: 50,
          },
          name: n,
          icon: toolsHelper.iconUni[i],
          iconFamily: 'iconfont',
          iconColor: '#808080',
          strokeStyle: '#fff',
          staticParams: {
            cType: 'tianrun',
          },
          initialValue: {
            typeName: toolsHelper.iconName[i],
            _typename: n,
            defaultValue: '0',
          },
        },
      };
      // @ts-ignore
      item.list.push(__obj__);
    });
  }
});

export default SysAssems;
