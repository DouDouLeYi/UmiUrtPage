import React from 'react';
import styles from './index.less';
import { registerNode } from '@topology/core/src/middles';
import { myShape } from 'node_tianrun/shape';
import { myAnchors } from 'node_tianrun/anchors';
import { myIconRect } from 'node_tianrun/iconRect';
import { myTextRect } from 'node_tianrun/textRect';
import { Topology } from '@topology/core';
import { register as registerFlow } from '@topology/flow-diagram';
import { register as registerClass } from '@topology/class-diagram';
import { register as registerSequence } from '@topology/sequence-diagram';
import { register as registerChart } from '@topology/chart-diagram';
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
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { ICONCOLOR, MQTT_LIST, TYPENAME } from './hepler';
import { Tooltip, Spin, Empty, Select } from 'antd';
import { getInitDrawInfo } from '@/services/index';
import controlMainBasePage from '@/base/controlMainBasePage';
import { connect } from 'dva';
import { formatPadding } from '@/pages/Centralized/Wiring/padding';

const { Option } = Select,
  prefix = 'power';

@connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
}))
class Tr_topology extends controlMainBasePage {
  canvas;
  canvasRef;
  ifFirstDrag;
  state = {
    tipVisible: false,
    nodeX: 0,
    nodeY: 0,
    tipName: '',
    msg: [],
    ifLoading: false,
    ifEmpty: false,
    main_select: [],
    deptId: '',
    deptNum: '',
  };
  componentDidMount() {
    super.componentDidMount();
    mqttCentre.connect();
    this.onInit();
  }

  onInit = async () => {
    await this._onGetStation(() => {
      if (this.state.deptList.length > 0) {
        let deptId = this.state.selectDeptId ? this.state.selectDeptId : '';
        let deptNum = this.state.selectDeptList[0] ? this.state.selectDeptList[0] : '';

        this.canvasRegister();
        this.__onListenerRegion__();
        this.setState(
          {
            deptId,
            deptNum,
          },
          () => {
            this._getDeviceStatusCount();
          },
        );
      }
    }, this.props.menuCode || '');
  };

  // mqtt监听
  mqttClient = () => {
    clientMqtt({
      list: MQTT_LIST,
      deptNum: '',
      deptId: this.state.deptId.toString(),
      prefix: prefix,
      callBack: this._clientMessage.call(this),
    });
  };

  // 取消监听
  mqttClear = () => {
    clearMqtt({
      list: MQTT_LIST,
      deptId: this.state.deptId.toString(),
      prefix: prefix,
    });
  };

  // 菜单切换
  _onChangeRegion(array, deptNum = '') {
    if (array && deptNum) {
      this.mqttClear();
      this.setState(
        {
          deptId: array,
          deptNum,
        },
        () => {
          this._getDeviceStatusCount();
        },
      );
    }
  }

  async _getDeviceStatusCount() {
    // 真厂数据
    let { deptId, deptNum } = this.state;
    this.setState({
      ifLoading: true,
    });
    let response = await getInitDrawInfo({
      deptId,
      deptNum,
    });
    if (response && response.statusCode === HttpCode.SUCCESS && response.draw) {
      this.setState({
        ifLoading: false,
        ifEmpty: false,
      });
      this._Topology.call(this, response);
    } else {
      this.setState({
        ifLoading: false,
        ifEmpty: true,
      });
    }
  }

  _onMessage(event) {
    // 第一次拖拽画布时回到原点bug修复
    if (event == 'space' && this.ifFirstDrag) {
      // let _canvas = this.canvasRef;
      // let rect = this.canvas.getRect();
      // this.canvas.translate(
      //   _canvas.clientWidth / 2 - rect.center.x,
      //   _canvas.clientHeight / 2 - rect.center.y,
      // );
      this.ifFirstDrag = false;
    }
    //  点击选中事件
    if (event == 'node') {
      // console.log(data);
    }
  }
  _nodeMouseover(e) {
    this.setState({
      nodeX: e.offsetX,
      nodeY: e.offsetY,
    });
  }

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
    let pad = 2;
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

  async _Topology(draw_data) {
    const canvasOptions = {
      on: this._onMessage.bind(this),
    };
    let _canvas = this.canvasRef;
    if (_canvas) {
      this.canvas = new Topology('topology-canvas', canvasOptions);
      this.ifFirstDrag = true;
      let Data = JSON.parse(draw_data.draw);
      // 锁定画布 禁止修改
      Data.locked = 1;
      // 第一次根据数据渲染
      this.canvas.open(Data);
      this.fitView();
      let rect = this.canvas.getRect();
      let data = this.canvas.data;

      let typeName = 'typeName';
      Data.pens.map((item, index) => {
        data.pens[index][typeName] = item.data.typeName ? item.data.typeName : '';
      });

      // 居中显示
      this.canvas.translate(
        _canvas.clientWidth / 2 - rect.center.x,
        _canvas.clientHeight / 2 - rect.center.y,
      );
      // 缩放自适应
      this._canvasScale(_canvas.clientWidth, _canvas.clientHeight, rect.width, rect.height);
      this._iconRender.call(this, data.pens, draw_data.data, true, canvasOptions);

      this.setState({
        main_select: draw_data.list,
      });
      await this.mqttClient();
      //延时重绘一次 解决开始iconfont可能加载不出来的bug
      setTimeout(() => {
        this.canvas.render();
      }, 500);
    }
  }

  _iconRender(pens, data, first, canvasOptions) {
    pens.map(item => {
      // 节点时绑定事件
      if (canvasOptions && item.type == 0) {
        canvasOptions.on = this._onMessage.bind(this, 'node', item);
        canvasOptions.on = this._onMessage.bind(this, 'moveInNode', item);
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
                  case 'NULL':
                    iconColor = ICONCOLOR.null;
                    break;
                  default:
                    iconColor = ICONCOLOR.null;
                    break;
                }
                name = TYPENAME[name] ? name : item.typeName;
                item.icon = TYPENAME[name];
                item.iconColor = iconColor;
              }
            } else {
              item.text = item.text.split(':')[0] + `:${item1.value}`;
            }
          }
        });
      }
    });
    this.canvas.render();
  }

  // 递归判断边界实现居中及满屏展示
  _canvasScale(c_w, c_h, r_w, r_h) {
    if (c_w < r_w || c_h < r_h) {
      this.canvas.scale(0.9);
      let _canvas = this.canvasRef;
      let rect = this.canvas.getRect();
      this._canvasScale(_canvas.clientWidth, _canvas.clientHeight, rect.width, rect.height);
    }
  }

  // 接收mqtt数据
  _clientMessage(message) {
    let msg = String.fromCharCode.apply(null, message);
    let res = JSON.parse(msg);
    this._iconRender.call(this, this.canvas.data.pens, res, false);
  }

  // 注册图形
  canvasRegister() {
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
  }

  _MenuByCode() {
    let { main_select } = this.state;
    if (main_select) {
      return main_select.map(item => {
        return (
          <Option value={item.id} key={item.id}>
            {item.description}
          </Option>
        );
      });
    }
  }

  _onCascaderChange_(e) {
    this._getDeviceStatusCount(e);
  }

  componentWillUnmount() {
    super.componentWillUnmount();
    this.mqttClear();
    //断开mqtt链接
    mqttCentre.end();
  }

  render() {
    let {
      tipVisible,
      nodeX,
      nodeY,
      tipName,
      ifLoading,
      ifEmpty,
      main_select,
      deptList = [],
      spinLoding,
      errorMsg = '',
    } = this.state;
    let defaultValue = '';
    if (main_select && main_select.length > 0) {
      defaultValue = main_select[0].id;
    }
    if (this._isSpinLoading_ || spinLoding) {
      return this._onLoadingRender();
    }
    if (deptList.length === 0) {
      return this._onEmptyRender();
    }
    if (errorMsg.length > 0) {
      return this._onErrorRender();
    }
    return (
      <div className={styles.page}>
        {this._onTopologyRender()}
        {/* 鼠标滑过轻提示 */}
        <div style={{ left: nodeX + 'px', top: nodeY + 'px' }} className={styles.tip}>
          <Tooltip title={tipName} visible={tipVisible} />
        </div>
        {ifLoading ? (
          <div className={styles.loading}>
            <Spin />
          </div>
        ) : null}
        {ifEmpty ? (
          <Empty style={{ margin: 'auto' }} />
        ) : (
          <div id="topology-canvas" className={styles.full} ref={e => (this.canvasRef = e)}>
            <div className={styles.main_select}>
              {
                <Select
                  defaultValue={defaultValue}
                  onSelect={this._onCascaderChange_.bind(this)}
                  key={defaultValue}
                  dropdownMatchSelectWidth={false}
                >
                  {this._MenuByCode.call(this)}
                </Select>
              }
            </div>
          </div>
        )}
      </div>
    );
  }
}

export default Tr_topology;
