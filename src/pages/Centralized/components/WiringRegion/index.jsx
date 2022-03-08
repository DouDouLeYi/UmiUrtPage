import React, { Component } from 'react';
import style from './index.less';
import Tabs from '@/components/Tabs';
import { HttpCode } from '#/utils/contacts';
import { Topology } from '@topology/core';
import { fetchAllData } from '@/services/centralized';
import { message, Spin } from 'antd';
import PropTypes from 'prop-types';
import _ from 'lodash';

import DATAJSON from '../../Wiring/qy';

class RealTime extends Component {
  render() {
    return <div className={style.flexBox}>111</div>;
  }
}
class WorkTail extends Component {
  render() {
    return <div className={style.flexBox}>222</div>;
  }
}
class MessageList extends Component {
  render() {
    return <div className={style.flexBox}>333</div>;
  }
}

export default class WiringRegion extends React.Component {
  CanvasRef = React.createRef();
  canvas;
  timer = null;
  draw_data = { draw: JSON.stringify(DATAJSON) };
  constructor(props) {
    super(props);
    this.state = {
      spinLoading: true,
      message: '',
      recordList: [],
      dataList: [],
      activedTabs: '',
    };
  }

  async componentDidMount() {
    await this.fetchData();
    await this._Topology();
  }

  async fetchData() {
    let res = await fetchAllData({
      deptId: this.props.deptId || 341,
      deptNum: this.props.deptNum || '01003080',
    });
    if (res && res?.statusCode === HttpCode.SUCCESS) {
      this.setState({
        spinLoading: false,
        recordList: res?.recordList || [],
        dataList: res?.dataList || [],
      });
    } else {
      this.setState({
        spinLoading: false,
        message: res?.message,
      });
      message.error(res?.message || '报错了');
    }
  }

  componentWillUnmount() {
    clearTimeout(this.timer);
  }

  _Topology() {
    const canvasOptions = {
      disableScale: true,
    };
    let _canvas = this.CanvasRef?.current;
    if (_canvas) {
      this.canvas = new Topology('topology-canvas-region', canvasOptions);
      this.canvas.isTROverflow = true;
      let Data = JSON.parse(this.draw_data.draw || {}),
        _pens = [...(this.props?._props?.pens || [])];
      Data.pens = _.map(_pens, (_p) => {
        _p.visible = true;
        return _p;
      });
      // 锁定画布 禁止修改
      Data.locked = 2;
      // 第一次根据数据渲染
      this.canvas.open(Data);
      this.canvas.data.bkColor = '#353738';
      let rect = this.canvas?.getRect(),
        data = this.canvas.data;

      // 居中显示
      this.canvas.translate(
        _canvas.clientWidth / 2 - rect.center.x,
        _canvas.clientHeight / 2 - rect.center.y,
      );
      // // 缩放自适应
      this._canvasScale(_canvas.clientWidth, _canvas.clientHeight, rect.width, rect.height);
      this._iconRender(data.pens, this.draw_data.data, true, canvasOptions);

      //延时重绘一次 解决开始iconfont可能加载不出来的bug
      this.timer = setTimeout(() => {
        this.canvas.render();
      }, 500);
    }
  }

  _iconRender = () => {
    // pens, data, first, canvasOptions
  };

  _canvasScale = (c_w, c_h, r_w, r_h) => {
    if (c_w < r_w || c_h < r_h) {
      this.canvas.scale(0.95);
      let _canvas = this.CanvasRef?.current;
      let rect = this.canvas?.getRect();
      this._canvasScale(_canvas.clientWidth, _canvas.clientHeight, rect.width, rect.height);
    }
  };

  renderSpin = () => {
    return <Spin className={style.spin} />;
  };

  changeFn = (type = '') => {
    this.setState({
      activedTabs: type,
    });
  };

  render() {
    const { spinLoading, recordList, dataList, activedTabs } = this.state;
    return spinLoading ? (
      this.renderSpin()
    ) : (
      <div className={`${style.wiringRegion}`}>
        <div className={`${style.wiringRegion_left} ${style.wiringRegion_slide}`}>
          <div
            ref={this.CanvasRef}
            id="topology-canvas-region"
            className={`${style.wiringRegion_left_canvas}`}
          />
        </div>
        <div className={`${style.wiringRegion_middle} ${style.wiringRegion_slide}`}>
          <div className={`${style.wiringRegion_middle_cont}`}>
            <Tabs
              brr={[
                { name: '实时数据', Comp: RealTime, key: 'realTime' },
                { name: '工作跟踪', Comp: WorkTail, key: 'workTail' },
                { name: '资产信息', Comp: MessageList, key: 'properMsg' },
              ]}
              data={dataList}
              isUnit={false}
              isWidth={false}
              isPadBottom={true}
              minWidth={'418px'}
              // isLoading={isLoading}
              // errorMsg={errorMes}
              onChange={this.changeFn}
              // type={type || ''}
              globalProps={{ ...this.props }}
              // isWork={this.state.isWork}
            />
          </div>
        </div>
        {activedTabs !== 'workTail' && (
          <div className={`${style.wiringRegion_right} ${style.wiringRegion_slide}`}>
            <div className={`${style.wiringRegion_right_cont}`}>
              {(recordList || []).map((_v, _i) => {
                return (
                  <div key={_v?.value || _i} className={`${style.wrc_slide}`}>
                    <div className={`${style.wrc_slide_cont}`}>{_v?.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }
}
WiringRegion.propTypes = {
  deptId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  deptNum: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  _props: PropTypes.object,
};
