import React from 'react';
import { Topology } from './node_modules/@topology/core';
// 图形库
import { registerNode } from './node_modules/@topology/core/src/middles';
import { myShape } from './node_modules/node_tianrun/shape';
import { myAnchors } from './node_modules/node_tianrun/anchors';
import { myIconRect } from './node_modules/node_tianrun/iconRect';
import { myTextRect } from './node_modules/node_tianrun/textRect';
import { register as registerFlow } from './node_modules/@topology/flow-diagram';
import {
  activityFinal,
  activityFinalIconRect,
  activityFinalTextRect,
  fork,
  forkHAnchors,
  forkIconRect,
  forkTextRect,
  forkVAnchors,
  register as registerActivity,
  swimlaneH,
  swimlaneHIconRect,
  swimlaneHTextRect,
  swimlaneV,
  swimlaneVIconRect,
  swimlaneVTextRect,
} from './node_modules/@topology/activity-diagram';
import { register as registerClass } from './node_modules/@topology/class-diagram';
import { register as registerSequence } from './node_modules/@topology/sequence-diagram';
import { register as registerChart } from './node_modules/@topology/chart-diagram';

import styles from './index.less';
import controlMainBasePage from '@/base/controlMainBasePage';
import { formatPadding, ICON_ENUM, ICON_COLOR_ENUM } from './helper';

export default class WiringCom extends controlMainBasePage {
  constructor(props) {
    super(props);
    this.state = {};
  }

  async componentDidMount() {
    await this.onInit();
  }

  componentWillUnmount() {
    this.destroy();
  }

  onInit = async () => {
    console.log(this.props);
    await this.canvasRegister();
    await this.initTopology({ ...(this.props.response || {}) });
    if (this.canvasRef) {
      window.addEventListener('resize', this.handCanvas, false);
    }
  };

  // 销毁
  destroy = () => {
    if (this.canvas) {
      this.canvas?.destroy();
    }
    window.removeEventListener('resize', this.handCanvas, false);
    clearTimeout(this.timer);
  };

  // 注册图形库
  canvasRegister = () => {
    registerFlow();
    registerActivity();
    registerClass();
    registerSequence();
    registerChart();

    registerNode('byq', myShape, myAnchors, myIconRect, myTextRect);
    registerNode('images', myShape, null, myIconRect, myTextRect);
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

  // 监听页面大小发生变化
  handCanvas = () => {
    const rect = this.canvas.getRect(),
      canvasRef = this.canvasRef;
    this._canvasScale(canvasRef.clientWidth, canvasRef.clientHeight, rect.width, rect.height);
    this.fitView();
    this.canvas.render();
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
    // // 3. 获取设置的留白值
    // const padding = formatPadding(pad);
    // // 4. 获取图形尺寸
    // const rect = this.canvas.getRect();
    // // 6. 计算缩放比
    // const s = (width - padding[1] - padding[3]) / rect.width;
    // this.canvas.scale(s);
  }

  // 更新canvas
  updateCanvas = (res = {}) => {
    this.initTopology(res);
  };

  initTopology(draw_data) {
    const canvasOptions = {
      disableScale: true,
    };
    let canvasRef = this.canvasRef;
    if (canvasRef) {
      // 创建画布
      this.canvas = new Topology('topology-canvas', canvasOptions);
      this.canvas.isTROverflow = true;
      let json = JSON.parse(draw_data?.draw || null) || {};
      // // 锁定画布 禁止修改
      json.locked = 2;
      // 第一次根据数据渲染
      this.canvas.open({ ...json });
      // this.canvas.open({ ...json, pens: json?.topologyData?.main || [] });
      // 修改背景颜色
      this.canvas.data.bkColor = '#222629';
      // 居中
      let rect = this.canvas.getRect();
      this._canvasScale(canvasRef.clientWidth, canvasRef.clientHeight, rect.width, rect.height);
      this.fitView();

      // 修改icon颜色
      this.renderIcon(draw_data?.data || []);
    }
  }

  _canvasScale = (c_w, c_h, r_w, r_h) => {
    if (c_w < r_w || c_h < r_h) {
      this.canvas.scale(0.95);
      let _canvas = this.canvasRef;
      let rect = this.canvas.getRect();
      this._canvasScale(_canvas.clientWidth, _canvas.clientHeight, rect.width, rect.height);
    }
  };

  renderIcon = (data = []) => {
    const pens = this.canvas?.data?.pens || [];
    pens.forEach((def) => {
      if (Array.isArray(data)) {
        data.forEach((item) => {
          if (item.id === def.id) {
            if (def.name !== 'text') {
              let typeName = def?.data?.typeName ? def?.data?.typeName : '',
                iconColor = '';
              if (def.icon && def?.data?.typeName) {
                switch (item.value) {
                  case 'True':
                    typeName = def?.data?.typeName.split('-')[0] + '-bihe';
                    iconColor = ICON_COLOR_ENUM.true;
                    break;
                  case 'False':
                    typeName = def?.data?.typeName.split('-')[0] + '-duankai';
                    iconColor = ICON_COLOR_ENUM.false;
                    break;
                  default:
                    typeName = def?.data?.typeName || '';
                    iconColor = def?.iconColor || ICON_COLOR_ENUM?.null;
                    break;
                }
                typeName = ICON_ENUM[typeName] ? typeName : def?.data?.typeName || '';
                def.icon = ICON_ENUM[typeName];
                def.data.typeName = typeName;
                def.iconColor = iconColor;
              }
            } else {
              def.text = def.text.split('：')[0] + `：${item.value}`;
            }
          }
        });
      }

      if (!def?.iconColor) {
        def.iconColor = ICON_COLOR_ENUM.null;
      }
    });
    this.canvas.render();
    this.props.getData && this.props.getData(this.canvas);
  };

  render() {
    return (
      <div className={styles.canvasBox}>
        <div id="topology-canvas" className={styles.full} ref={(e) => (this.canvasRef = e)} />
      </div>
    );
  }
}
