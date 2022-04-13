import { toolsHelper } from './helper';
import { EventAction, s8 } from '@topology/core';
const SysAssems = [
  {
    name: '天润电气组件',
    expand: true,
    list: [],
  },
  {
    name: '常用组件',
    expand: true,
    list: [
      {
        name: '表格',
        icon: 'icon-size t-icon t-biaoge',
        type: 'react',
        data: {
          disableInput: true,
          disableAnchor: true,
          lineWidth: 0,
          text: '',
          rect: {
            width: 600,
            height: 180,
          },
          name: 'antdTable',
          data: {
            pagination: false,
            dataSource: [
              {
                key: '1',
                name: '胡彦斌',
                age: 32,
                address: '西湖区湖底公园1号',
              },
              {
                key: '2',
                name: '胡彦祖',
                age: 42,
                address: '西湖区湖底公园1号',
              },
            ],
            columns: [
              {
                title: '姓名',
                dataIndex: 'name',
              },
              {
                title: '年龄',
                dataIndex: 'age',
              },
              {
                title: '住址',
                dataIndex: 'address',
              },
            ],
          },
        },
      },
      {
        name: '选择框',
        icon: 'icon-size t-icon t-xialacaidan',
        type: 'react',
        data: {
          disableInput: true,
          disableAnchor: true,
          lineWidth: 0,
          text: '',
          rect: {
            width: 120,
          },
          name: 'antdSelect',
          data: {
            dataSource: [
              { label: '选项1', value: s8() },
              { label: '选项2', value: s8() },
              { label: '选项3', value: s8() },
            ],
            columns: [
              {
                title: '属性值',
                dataIndex: 'label',
              },
              {
                title: '属性ID',
                dataIndex: 'value',
                editable: false,
              },
            ],
          },
          events: [
            {
              name: 'click',
              action: EventAction.Function, // 执行动作
            },
          ],
        },
      },
      {
        name: '返回按钮',
        icon: 'icon-size t-icon t-anniu',
        type: 'react',
        data: {
          disableInput: true,
          disableAnchor: true,
          lineWidth: 0,
          text: '',
          rect: {
            width: 120,
            height: 35,
          },
          name: 'returnButton',
          data: {
            dataSource: '一次性接线图',
          },
          events: [
            {
              name: 'click',
              action: EventAction.Function, // 执行动作
            },
          ],
        },
      },
      {
        name: '自定义表格',
        icon: 'icon-size t-icon t-biaoge',
        type: 'react',
        data: {
          disableInput: true,
          disableAnchor: true,
          lineWidth: 0,
          text: '',
          rect: {
            width: 600,
            height: 180,
          },
          name: 'customTable',
          data: {
            data: [
              [
                {
                  text: '事故',
                  span: 24,
                },
              ],
              [
                {
                  text: '出口',
                  span: 6,
                },
                {
                  text: '复压过流保护出口',
                  span: 9,
                },
                {
                  text: '复压过流保护出口',
                  span: 9,
                },
              ],
            ],
          },
        },
      },
      {
        name: '列表组',
        icon: 'icon-size t-icon t-biaoge',
        type: 'react',
        data: {
          disableInput: true,
          disableAnchor: true,
          lineWidth: 0,
          text: '',
          rect: {
            width: 100,
            height: 50,
          },
          name: 'listitem',
          data: {},
        },
      },
      {
        name: '',
        icon: 'icon-size t-icon t-biaoge',
        type: 'react',
        data: {
          disableInput: true,
          disableAnchor: true,
          lineWidth: 0,
          text: '',
          rect: {
            width: 200,
            height: 50,
          },
          name: 'singleitem',
          data: {},
        },
      },
    ],
  },
  {
    name: '电气工程常用字母和字符',
    list: [],
  },
  {
    name: '基本形状',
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
        name: 'text',
        icon: 'icon-text',
        data: {
          text: 'le5le-topology / 乐吾乐',
          rect: {
            width: 160,
            height: 30,
          },
          name: 'text',
        },
      },
      {
        name: 'image',
        icon: 'icon-image',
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
        name: '视频/网页',
        icon: 'icon-pc',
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
    ],
  },
  // {
  //   name: '表单',
  //   expand: true,
  //   list: [
  //     {
  //       name: '表格',
  //       icon: 'icon-size t-icon t-biaoge',
  //       data: {
  //         disableAnchor: true,
  //         name: 'table',
  //         rect: {
  //           width: 550,
  //           height: 210,
  //         },
  //         specialProp: 'data',
  //         hideAnchor: true,
  //         table: {
  //           colWidth: 150,
  //           rowHeight: 40,
  //           header: {
  //             height: 50,
  //             fontWeight: 'bold',
  //             // show: false,
  //             data: [
  //               {
  //                 width: 100,
  //                 text: '设备 ID',
  //               },
  //               {
  //                 text: '设备名称',
  //               },
  //               {
  //                 text: '数据协议',
  //               },
  //               {
  //                 text: '状态',
  //               },
  //             ],
  //           },
  //           data: [
  //             {
  //               data: [
  //                 '1',
  //                 '温度传感器',
  //                 'MQTT',
  //                 {
  //                   text: '正在运行',
  //                   color: 'red',
  //                 },
  //               ],
  //             },
  //             {
  //               data: ['2', '湿度传感器', 'MQTT', '正在运行'],
  //             },
  //             {
  //               data: ['3', '物联网设备', 'MQTT', '正在运行'],
  //             },
  //             {
  //               data: ['4', '物联网设备/智能家居/智慧城市', 'MQTT', '正在运行'],
  //             },
  //           ],
  //         },
  //       },
  //     },
  //     {
  //       name: '复选框',
  //       icon: 'icon-size t-icon t-xuanzeqi',
  //       data: {
  //         disableInput: true,
  //         disableAnchor: true,
  //         name: 'checkbox',
  //         rect: {
  //           width: 150,
  //           height: 100,
  //         },
  //         direction: 'vertical',
  //         options: [
  //           { text: '水果', background: '#ff0000' },
  //           { text: '蔬菜', background: '#00ff00', isChecked: true },
  //           { text: '谷物', background: '#0000ff', isForbidden: true },
  //         ],
  //       },
  //     },
  //     {
  //       name: '单选框',
  //       icon: 'icon-size t-icon t-danxuankuang',
  //       data: {
  //         disableInput: true,
  //         disableAnchor: true,
  //         rect: {
  //           width: 150,
  //           height: 100,
  //         },
  //         name: 'radio',
  //         direction: 'vertical',
  //         options: [
  //           { text: '水果', background: '#ff0000' },
  //           { text: '蔬菜', background: '#00ff00', isChecked: true },
  //           { text: '谷物', background: '#0000ff', isForbidden: true },
  //         ],
  //       },
  //     },
  //     {
  //       name: '开关',
  //       icon: 'icon-size t-icon t-kaiguan',
  //       data: {
  //         disableInput: true,
  //         disableAnchor: true,
  //         rect: {
  //           height: 30,
  //           width: 60,
  //         },
  //         name: 'switch',
  //         checked: false,
  //         offColor: '#BFBFBF',
  //         onColor: '#1890ff',
  //         disableOffColor: '#E5E5E5',
  //         disableOnColor: '#A3D3FF',
  //       },
  //     },
  //     {
  //       name: '按钮',
  //       icon: 'icon-size t-icon t-anniu',
  //       data: {
  //         name: 'rectangle',
  //         disableAnchor: true,
  //         rect: {
  //           width: 80,
  //           height: 30,
  //         },
  //         borderRadius: 0.2,
  //         text: '按钮',
  //         background: '#1890ff',
  //         color: '#1890ff',
  //         textColor: '#ffffff',
  //         activeBackground: '#40a9ff', //选中
  //         activeColor: '#40a9ff',
  //         activeTextColor: '#ffffff',
  //         hoverBackground: '#40a9ff', //鼠标经过
  //         hoverColor: '#40a9ff',
  //         hoverTextColor: '#ffffff',
  //       },
  //     },
  //     {
  //       name: '输入框',
  //       icon: 'icon-size t-icon t-shurukuang',
  //       data: {
  //         name: 'rectangle',
  //         rect: {
  //           height: 50,
  //           width: 200,
  //         },
  //         input: true,
  //         borderRadius: 0.05,
  //         ellipsis: true,
  //         text: '输入数据',
  //         textAlign: 'left',
  //         color: '#D9D9D9FF',
  //         textColor: '#000000FF',
  //         hoverTextColor: '#000000FF',
  //         activeTextColor: '#000000FF',
  //         textLeft: 10,
  //       },
  //     },
  //     {
  //       name: '选择器',
  //       icon: 'icon-size t-icon t-xialacaidan',
  //       data: {
  //         // disableInput: true,
  //         // disableAnchor: true,
  //         name: 'rectangle',
  //         rect: {
  //           height: 50,
  //           width: 200,
  //         },
  //         borderRadius: 0.05,
  //         ellipsis: true,
  //         text: '选项1',
  //         textAlign: 'left',
  //         color: '#D9D9D9FF',
  //         textColor: '#000000FF',
  //         hoverTextColor: '#000000FF',
  //         activeTextColor: '#000000FF',
  //         textLeft: 10,
  //         dropdownList: [
  //           { text: '选项1', background: '#ff0000' },
  //           { text: '选项2', background: '#00ff00' },
  //           { text: '选项3', background: '#0000ff' },
  //         ],
  //       },
  //     },
  //   ],
  // },
  {
    name: '流程图',
    expand: true,
    list: [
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
        name: '流程',
        icon: 'icon-rectangle',
        data: {
          text: '流程',
          rect: {
            width: 120,
            height: 40,
          },
          name: 'rectangle',
        },
      },
      {
        name: '判定',
        icon: 'icon-diamond',
        data: {
          text: '判定',
          rect: {
            width: 120,
            height: 60,
          },
          name: 'diamond',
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
        name: '活动',
        icon: 'icon-action',
        data: {
          text: '活动',
          rect: {
            width: 120,
            height: 50,
          },
          borderRadius: 0.25,
          name: 'rectangle',
        },
      },
      {
        name: '决策/合并',
        icon: 'icon-diamond',
        data: {
          text: '决策',
          rect: {
            width: 120,
            height: 50,
          },
          name: 'diamond',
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
    ],
  },
  // {
  //   name: '图表控件',
  //   expand: true,
  //   list: [
  //     {
  //       name: '折线图',
  //       icon: 'icon-line-chart',
  //       data: {
  //         text: '折线图',
  //         rect: {
  //           width: 300,
  //           height: 200,
  //         },
  //         name: 'echarts',
  //
  //         echarts: {
  //           option: {
  //             xAxis: {
  //               type: 'category',
  //               data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  //             },
  //             yAxis: {
  //               type: 'value',
  //             },
  //             series: [
  //               {
  //                 data: [820, 932, 901, 934, 1290, 1330, 1320],
  //                 type: 'line',
  //               },
  //             ],
  //           },
  //         },
  //       },
  //     },
  //     {
  //       name: '柱状图',
  //       icon: 'icon-bar-chart',
  //       data: {
  //         text: '柱状图',
  //         rect: {
  //           width: 300,
  //           height: 200,
  //         },
  //         name: 'echarts',
  //         echarts: {
  //           option: {
  //             color: ['#3398DB'],
  //             tooltip: {
  //               trigger: 'axis',
  //               axisPointer: {
  //                 // 坐标轴指示器，坐标轴触发有效
  //                 type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
  //               },
  //             },
  //             grid: {
  //               left: '3%',
  //               right: '4%',
  //               bottom: '3%',
  //               containLabel: true,
  //             },
  //             xAxis: [
  //               {
  //                 type: 'category',
  //                 data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  //                 axisTick: {
  //                   alignWithLabel: true,
  //                 },
  //               },
  //             ],
  //             yAxis: [
  //               {
  //                 type: 'value',
  //               },
  //             ],
  //             series: [
  //               {
  //                 name: '直接访问',
  //                 type: 'bar',
  //                 barWidth: '60%',
  //                 data: [10, 52, 200, 334, 390, 330, 220],
  //               },
  //             ],
  //           },
  //         },
  //       },
  //     },
  //     {
  //       name: '饼图',
  //       icon: 'icon-pie-chart',
  //       data: {
  //         text: '饼图',
  //         rect: {
  //           width: 200,
  //           height: 200,
  //         },
  //         name: 'echarts',
  //         echarts: {
  //           option: {
  //             tooltip: {
  //               trigger: 'item',
  //               formatter: '{a} <br/>{b}: {c} ({d}%)',
  //             },
  //             legend: {
  //               orient: 'vertical',
  //               x: 'left',
  //               data: ['直接访问', '邮件营销', '联盟广告', '视频广告', '搜索引擎'],
  //             },
  //             series: [
  //               {
  //                 name: '访问来源',
  //                 type: 'pie',
  //                 radius: ['50%', '70%'],
  //                 avoidLabelOverlap: false,
  //                 label: {
  //                   normal: {
  //                     show: false,
  //                     position: 'center',
  //                   },
  //                   emphasis: {
  //                     show: true,
  //                     textStyle: {
  //                       fontSize: '30',
  //                       fontWeight: 'bold',
  //                     },
  //                   },
  //                 },
  //                 labelLine: {
  //                   normal: {
  //                     show: false,
  //                   },
  //                 },
  //                 data: [
  //                   { value: 335, name: '直接访问' },
  //                   { value: 310, name: '邮件营销' },
  //                   { value: 234, name: '联盟广告' },
  //                   { value: 135, name: '视频广告' },
  //                   { value: 1548, name: '搜索引擎' },
  //                 ],
  //               },
  //             ],
  //           },
  //         },
  //       },
  //     },
  //     {
  //       name: '仪表盘',
  //       icon: 'icon-dashboard-chart',
  //       data: {
  //         text: '仪表盘',
  //         rect: {
  //           width: 300,
  //           height: 300,
  //         },
  //         name: 'echarts',
  //         echarts: {
  //           option: {
  //             tooltip: {
  //               formatter: '{a} <br/>{b} : {c}%',
  //             },
  //             toolbox: {
  //               feature: {
  //                 restore: {},
  //                 saveAsImage: {},
  //               },
  //             },
  //             series: [
  //               {
  //                 name: '业务指标',
  //                 type: 'gauge',
  //                 detail: { formatter: '{value}%' },
  //                 data: [{ value: 50, name: '完成率' }],
  //               },
  //             ],
  //           },
  //         },
  //       },
  //     },
  //   ],
  // },
];

let __obj__ = {};
SysAssems.map((item) => {
  if (item.name === '天润电气组件') {
    toolsHelper.name.map((n: string, i: number) => {
      __obj__ = {
        name: n,
        icon: toolsHelper.iconName[i],
        type: 'tianrun',
        data: {
          rect: {
            width: 50,
            height: 50,
          },
          name: n === '变压器' ? 'byq' : 'images',
          icon: toolsHelper.iconUni[i],
          iconFamily: 'iconfont',
          iconColor: '#808080',
          strokeStyle: '#fff',
        },
      };
      // @ts-ignore
      item.list.push(__obj__);
    });
  }
});

export default SysAssems;
