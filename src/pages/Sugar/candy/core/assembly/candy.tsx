import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { toolsHelper } from './helper';
import { primitivesLayout } from './helper';

const Candy = (operationType: OPERATION_TYPE | undefined) => {
  switch (operationType) {
    case OPERATION_TYPE.PRIMITIVES:
      return [
        {
          name: '天润电气组件',
          expand: true,
          list: toolsHelper.name.map((n: string, i: number) => {
            return {
              name: n,
              icon: toolsHelper.iconName[i],
              type: 'tianrun',
              data: {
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
                },
                ...primitivesLayout,
              },
            };
          }),
        },
        {
          name: '电气工程常用字母和字符',
          list: [],
        },
        {
          name: '国家电网常用字母和字符',
          list: [],
        },
        {
          name: '流程图',
          expand: true,
          list: [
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
          ].map((n) => {
            return {
              ...n,
              data: { ...n.data, ...primitivesLayout },
            };
          }),
        },
      ];
    case OPERATION_TYPE.UNIT:
      return [
        {
          name: '常用组件',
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
                name: '文本',
                initialValue: {
                  device: 1,
                },
                attributeList: [
                  {
                    span: 24,
                    id: 'device',
                    type: 'radio',
                    label: '',
                    defaultValue: 1,
                    otherAttribute: {
                      emitId: 999988888111,
                    },
                    options: [
                      {
                        label: '固定',
                        value: 1,
                      },
                      {
                        label: '动态',
                        value: 2,
                      },
                    ],
                  },
                  {
                    span: 24,
                    type: 'divider',
                  },
                  {
                    type: 'input',
                    label: '设备名称',
                    id: 'deviceName',
                    span: 24,
                    otherAttribute: {
                      rules: [{ required: true, message: '请输入设备名称' }, { whitespace: true }],
                      maxLength: 50,
                      emitId: 999988888111,
                      HiddenValue: 1,
                    },
                    defaultValue: true,
                  },
                  {
                    type: 'select',
                    label: '关联组件',
                    id: 'deviceName',
                    span: 12,
                    otherAttribute: {
                      rules: [{ required: true, message: '请输入设备名称' }],
                      size: 'small',
                      showSearch: true,
                      emitId: 999988888111,
                      HiddenValue: 2,
                    },
                    options: [],
                    defaultValue: true,
                    name: '设备编号',
                    // response: {
                    //   getGlobal: true,
                    //   dicUrl: 'deviceId',
                    // },
                  },
                  {
                    type: 'input',
                    label: '显示属性',
                    id: 'properties',
                    span: 12,
                    otherAttribute: {
                      rules: [{ required: true, message: '请输入显示属性' }, { whitespace: true }],
                      maxLength: 50,
                      emitId: 999988888111,
                      HiddenValue: 2,
                    },
                    defaultValue: true,
                  },
                ],
              },
            },
          ],
        },
      ];
    case undefined:
      return [];
    case OPERATION_TYPE.DIAGRAM: {
      throw new Error('Not implemented yet: OPERATION_TYPE.DIAGRAM case');
    }
  }
};

export default Candy;
