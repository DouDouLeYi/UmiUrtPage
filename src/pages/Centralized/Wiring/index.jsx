import React from 'react';
import styles from './index.less';
import { Topology } from '@topology/core';
import Control from '../components/ControlBox';
import { getConsoleConfigTree, getDrawData, getInitDrawInfo } from '@/services/centralized';
import message from '#/components/Message';
import { HttpCode } from '#/utils/contacts';
import controlMainBasePage from '@/base/controlMainBasePage';
import style from '../AirForce/index.less';
import { registerNode } from '@topology/core/src/middles';
import { myShape } from 'node_tianrun/shape';
import { myAnchors } from 'node_tianrun/anchors';
import { myIconRect } from 'node_tianrun/iconRect';
import { myTextRect } from 'node_tianrun/textRect';
import { register as registerFlow } from '@topology/flow-diagram';
import { register as registerClass } from '@topology/class-diagram';
import { register as registerSequence } from '@topology/sequence-diagram';
import { register as registerChart } from '@topology/chart-diagram';
import { formatPadding } from './padding';
import { MQTT_TYPE_ENUM } from '../helper';
import { MQTT_TIMERS } from '@/pages/Centralized/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { mqttCentre } from '#/utils/mqttCentre';
import { intervalUpdata } from '@/services';

import {
  activityFinal,
  activityFinalIconRect,
  activityFinalTextRect,
  swimlaneV,
  swimlaneVIconRect,
  swimlaneVTextRect,
  swimlaneH,
  swimlaneHIconRect,
  swimlaneHTextRect,
  fork,
  forkHAnchors,
  forkIconRect,
  forkTextRect,
  forkVAnchors,
} from '@topology/activity-diagram';

const TYPENAME = {
  icondianyahuganqi: '\ue801',
  iconbaoxiankaiguan: '\ue815',
  'iconjiedikaiguan-duankai': '\ue808',
  'iconjiedikaiguan-bihe': '\ue809',
  'icondaozha-duankai': '\ue810',
  'icondaozha-bihe': '\ue811',
  'iconshoucheshiduanluqi-duankai': '\ue806',
  'iconshoucheshiduanluqi-bihe': '\ue807',
  'icongudingshiduanluqi-duankai': '\ue804',
  'icongudingshiduanluqi-bihe': '\ue805',
  'icongelishouche-kaiwei': '\ue817',
  iconfangdianjiange: '\ue816',
  'icongelishouche-hewei': '\ue818',
  icondianrongqi: '\ue819',
  icondiankangqi: '\ue820',
  iconjiedibian: '\ue821',
  icondianyahuganqi2: '\ue822',
  iconSVG: '\ue823',
  iconbileiqi2: '\ue824',
  icongaojing: '\ue825',
  iconzhubian1: '\ue826',
  iconzhubian2: '\ue827',
  iconyouzaitiaoyabianyaqixia: '\ue641',
  iconyouzaitiaoyabianyaqishang: '\ue640',
  x: 123,
};
const ICONCOLOR = {
  true: '#FF0000',
  false: '#00FF00',
  null: '#808080',
};
const MQTT_ENUM = {
  MQTT_ENUM_WIRING: 'wiringDiagram',
};

export default class Wiring extends controlMainBasePage {
  canvas;
  canvasRef;
  ifFirstDrag;
  timer = null;
  _quad_ = 'wiring';
  isGetMqtt = false;
  _MQTT_LIST_ = [{ key: MQTT_ENUM.MQTT_ENUM_WIRING, value: '/wiringDiagram', side: 'web' }];
  draw = '';
  mqttData = {};
  timerMqtt = null;
  timeoutFlag = false;
  constructor(props) {
    super(props);
    this.state = {
      controlData: [],
      spinLoding: false,
      error: false,
      errMessage: '',
      first: true,
    };
  }

  async componentDidMount() {
    setInterval(async () => {
      await intervalUpdata();
    }, 1000 * 60 * 2);
    await this._onInit();
  }
  fdFun = (res, key = '') => {
    let cur = this.mqttData[key];
    if (cur) {
      (res?.data || []).forEach(item => {
        cur.dataIds[item.assetNum] = {
          ...item,
          id: item?.assetNum,
          value: item?.val || '-',
        };
      });
      this.mqttData[key] = cur;
    } else {
      let obj = {};
      (res?.data || []).forEach(n => {
        obj[n.assetNum] = {
          ...n,
          id: n?.assetNum,
          value: n?.val || '-',
        };
      });
      this.mqttData[key] = {
        ...(res?.data || []),
        dataIds: obj,
      };
    }
    if (this.timeoutFlag) {
      return;
    }
    this.timeoutFlag = true;
    this.timerMqtt = setTimeout(() => {
      if (Object.keys(this.mqttData).length) {
        Object.keys(this.mqttData).forEach(_key => {
          this.getMqttData(
            Object.keys(this.mqttData[_key].dataIds).map(n => {
              return this.mqttData[_key].dataIds[n];
            }),
            _key,
          );
        });
        this.timeoutFlag = false;
        this.mqttData = {};
        clearTimeout(this.timerMqtt);
      }
    }, MQTT_TIMERS);
  };

  _onInit = async () => {
    await this._destory();
    const { globalProps = {} } = this.props;
    await this.getData();
    this.canvasRegister();
    await this.getDraw();
    let _canvas = this.canvasRef;
    if (_canvas) {
      window.addEventListener('resize', this.handelCanvas, false);
    }
    await this.monitorMqtt();

    mqttCentre.subscribeReconnect(`${this._quad_}Reconnect`, async () => {
      this.isGetMqtt = false;
      let res;
      if (this.draw) {
        res = await getDrawData({
          deptId: this.props.deptId,
        });
        res.draw = this.draw;
      } else {
        res = await getInitDrawInfo({
          deptId: this.props.deptId,
          deptNum: globalProps.deptNum,
        });
        this.draw = res.draw;
      }
      if (res && res.statusCode === HttpCode.SUCCESS) {
        this.isGetMqtt = true;
        this._Topology(res);
      }
      this.props.handelSwitchStatus(true);
    });
  };

  monitorMqtt = () => {
    const { globalProps = {} } = this.props;
    clientMqtt({
      list: this._MQTT_LIST_,
      deptNum: globalProps.deptNum,
      callBack: this._clientMessage.bind(this),
      prefix: this._quad_,
    });
  };

  componentWillUnmount() {
    this._destory();
  }

  _destory = () => {
    if (this.canvas) {
      this.canvas?.destroy();
    }
    window.removeEventListener('resize', this.handelCanvas, false);
    clearTimeout(this.timer);
    clearTimeout(this.timerMqtt);
    clearMqtt({ list: this._MQTT_LIST_, prefix: this._quad_ });
    mqttCentre.unsubscribeReconnect(`${this._quad_}Reconnect`);
  };

  _clientMessage = (res, key = '') => {
    if (!this.isGetMqtt) return;
    try {
      if ([`${this._quad_}${MQTT_ENUM.MQTT_ENUM_WIRING}`].indexOf(key) >= 0) {
        this.fdFun(res, key);
        // this.getMqttData(res);
      }
    } catch (e) {
      // console.log(e)
    }
  };

  getMqttData = (obj, key = '') => {
    if (key === `${this._quad_}${MQTT_TYPE_ENUM.DIAGRAM}` && !this.state.first) {
      this._iconRender.call(this, this.canvas.data.pens, obj, false);
    }
  };

  handelCanvas = () => {
    // setTimeout(()=>{
    this.fitView();
    let _canvas = this.canvasRef;
    let rect = this.canvas.getRect();
    this._canvasScale(_canvas.clientWidth, _canvas.clientHeight, rect.width, rect.height);
    // },500)
  };

  getDraw = async () => {
    const { globalProps = {} } = this.props;
    let res = await getInitDrawInfo({
      deptId: this.props.deptId,
      deptNum: globalProps.deptNum,
    });
    if (res && res.statusCode === HttpCode.SUCCESS) {
      this.draw = res.draw;
      this.isGetMqtt = true;
      this._Topology(res);
    } else {
      this.setState({
        error: true,
        errMessage: res?.message || '',
      });
      message.error(res?.message || '接口报错了');
    }
    this.setState({ spinLoding: false, first: false });
    this.props.handelSwitchStatus(true);
  };
  getViewCenter(viewPadding) {
    const padding = formatPadding(viewPadding);
    let _canvas = this.canvasRef;
    return {
      x: (_canvas.clientWidth - padding[1] - padding[3]) / 2 + padding[3],
      y: (_canvas.clientHeight - padding[0] - padding[2]) / 2 + padding[0],
    };
  }
  centerView(padding) {
    if (!this.hasView()) return;
    const rect = this.canvas && this.canvas.getRect();
    const viewCenter = this.getViewCenter(padding);
    const { center } = rect;
    this.canvas && this.canvas.translate(viewCenter.x - center.x, viewCenter.y - center.y);
    return true;
  }
  hasView() {
    const rect = this.canvas && this.canvas.getRect();
    return !(rect.width === 99999 || rect.height === 99999);
  }
  fitView() {
    if (!this.hasView()) return;
    // 1. 重置画布尺寸为容器尺寸
    let pad = 8;
    const { parentElem } = this.canvas;
    const { offsetWidth: width, offsetHeight: height } = parentElem;
    this.canvas.resize({
      width,
      height,
    });
    // 2. 图形居中
    this.centerView(pad);
    // 3. 获取设置的留白值
    const padding = formatPadding(pad);
    // 4. 获取图形尺寸
    const rect = this.canvas.getRect();
    // 6. 计算缩放比
    const w = (width - padding[1] - padding[3]) / rect.width;

    this.canvas.scale(w);
  }

  _Topology(draw_data) {
    const _list = draw_data?.list,
      scaleID = [18];
    const isScale = _list?.length && scaleID.includes(_list[0]?.id);
    const canvasOptions = {
      on: this._onMessage,
      disableScale: isScale ? false : true,
    };
    let _canvas = this.canvasRef;
    if (_canvas) {
      this.canvas = new Topology('topology-canvas', canvasOptions);
      this.canvas.isTROverflow = true;
      this.ifFirstDrag = true;
      let Data = JSON.parse(draw_data.draw || []);
      // 锁定画布 禁止修改
      if (isScale) {
        Data.locked = 1;
      } else {
        Data.locked = 2;
      }
      // 第一次根据数据渲染
      this.canvas.open(Data);
      this.fitView();

      // setTimeout(() => {
      // let rect = this.canvas.getRect();

      let data = this.canvas.data;
      this.canvas.data.bkColor = '#222629';
      let rect = this.canvas.getRect();
      let typeName = 'typeName';
      Data.pens.map((item, index) => {
        data.pens[index][typeName] = item.data.typeName ? item.data.typeName : '';
      });

      // 居中显示
      this.canvas.translate(
        _canvas.clientWidth / 2 - rect.center.x,
        _canvas.clientHeight / 2 - rect.center.y,
      );
      // // 缩放自适应
      this._canvasScale(_canvas.clientWidth, _canvas.clientHeight, rect.width, rect.height);
      this._iconRender(data.pens, draw_data.data, true, canvasOptions);

      // this.setState({
      //   main_select: draw_data.list,
      // });

      //延时重绘一次 解决开始iconfont可能加载不出来的bug
      this.timer = setTimeout(() => {
        this.canvas?.render();
      }, 500);
    }
  }

  async getData() {
    this.setState({ spinLoding: true });
    this.props.handelSwitchStatus(false);
    const { globalProps = {} } = this.props;
    let res = await getConsoleConfigTree({
      code: 'DeptConsoleCode',
      deptNum: globalProps.deptNum || '',
      viewId: globalProps.id || '',
    });

    if (res && res.statusCode === HttpCode.SUCCESS) {
      this.setState({
        controlData: res.dataList,
      });
    } else {
      this.setState({
        controlData: [],
        spinLoding: false,
      });
    }
  }

  _iconRender = (pens, data, first, canvasOptions) => {
    pens.map(item => {
      // 节点时绑定事件
      if (canvasOptions && item.type == 0) {
        // canvasOptions.on = this._onMessage.bind( 'node', item);
        // canvasOptions.on = this._onMessage.bind( 'moveInNode', item);
      }
      if (Array.isArray(data)) {
        data.map(item1 => {
          if (item1.id == item.id) {
            if (item.name != 'text') {
              let name = item.typeName ? item.typeName : '',
                iconColor = '';
              if (item.icon && item.typeName) {
                switch (item1.value) {
                  case 'True':
                    name = item.typeName.split('-')[0] + '-bihe';
                    iconColor = ICONCOLOR.true;
                    break;
                  case 'False':
                    name = item.typeName.split('-')[0] + '-duankai';
                    iconColor = ICONCOLOR.false;
                    break;
                  // case 'NULL':
                  //   iconColor = ICONCOLOR.null;
                  //   break;
                  default:
                    name = item.typeName;
                    iconColor = item.iconColor;
                    break;
                }
                name = TYPENAME[name] ? name : item.typeName;
                item.icon = TYPENAME[name];
                item.typeName = name;
                item.iconColor = iconColor;
              }
            } else {
              item.text = item.text.split('：')[0] + `：${item1.value}`;
            }
          }
        });
      }

      if (!item.iconColor) {
        item.iconColor = ICONCOLOR.null;
      }
    });
    this.canvas.render();
    this.props.getData(this.canvas);
  };

  _canvasScale = (c_w, c_h, r_w, r_h) => {
    if (c_w < r_w || c_h < r_h) {
      this.canvas.scale(0.95);
      let _canvas = this.canvasRef;
      let rect = this.canvas.getRect();
      this._canvasScale(_canvas.clientWidth, _canvas.clientHeight, rect.width, rect.height);
    }
  };

  canvasRegister = () => {
    registerNode('byq', myShape, myAnchors, myIconRect, myTextRect);
    registerNode('images', myShape, null, myIconRect, myTextRect);
    registerFlow();
    // registerActivity();
    registerClass();
    registerSequence();
    registerChart();

    // activity
    registerNode(
      'activityFinal',
      activityFinal,
      null,
      activityFinalIconRect,
      activityFinalTextRect,
    );
    registerNode('swimlaneV', swimlaneV, null, swimlaneVIconRect, swimlaneVTextRect);
    registerNode('swimlaneH', swimlaneH, null, swimlaneHIconRect, swimlaneHTextRect);
    registerNode('forkH', fork, forkHAnchors, forkIconRect, forkTextRect);
    registerNode('forkV', fork, forkVAnchors, forkIconRect, forkTextRect);
  };

  _onMessage = (event, slide) => {
    if (event === 'node' && slide?.name === 'text') {
      // let filterList = [];
      // _.map(this.canvas?.data?.pens||[], _d => {
      //   if(_d?.data?.type === slide?.data?.type) {
      //     filterList.push(_d?.id || null);
      //   }
      // });
      // let pens = (this.canvas?.data?.pens || []).filter(_d => _d?.data?.type === slide?.data?.type);
      //
      // Modal.show({title: slide?.text || '', _props: {pens: pens}}, WiringRegion);
      // 第一次拖拽画布时回到原点bug修复
      // if (event == 'space' && this.ifFirstDrag) {
      //   let _canvas = this.canvasRef;
      //   let rect = this.canvas.getRect();
      //   this.canvas.translate(
      //     _canvas.clientWidth / 2 - rect.center.x,
      //     _canvas.clientHeight / 2 - rect.center.y,
      //   );
      //   this.ifFirstDrag = false;
      // }
    }
  };

  render() {
    const { controlData, spinLoding, error, errMessage } = this.state;
    if (error) {
      return this._onErrorRender(errMessage || '', true, true);
    }
    return (
      <div className={styles.canvasBox}>
        {controlData && controlData.length ? <Control controlData={controlData} /> : ''}

        <div id="topology-canvas" className={styles.full} ref={e => (this.canvasRef = e)} />
        {spinLoding ? (
          <div className={style.full_style}>{this._onLoadingRender(false, true)}</div>
        ) : null}
      </div>
    );
  }
}
