import React from 'react';
import style from './index.less';
import AirForce from '../AirForce/index.jsx';
import Wiring from '../Wiring';
import FanMatrix from '../FanMatrix';
import PropTypes from 'prop-types';
import { OPERATE_ENUM } from '../helper';
import { connect } from 'dva';
import ChartControl from '../components/ChartControl';
import { intervalUpdata } from '@/services';

@connect(
  ({ centralized }) => ({
    deptId: centralized?.deptId,
    deptNum: centralized?.deptNum,
  }),
  null,
  null,
  { forwardRef: true },
)
export default class Monitor extends React.Component {
  DeptView = React.createRef();
  WiringDiagram = React.createRef();
  DeptFanView = React.createRef();

  constructor(props) {
    super(props);
    this.state = {
      chart: null,
      pageOperate: '',
    };
  }

  componentDidMount() {
    setInterval(async () => {
      await intervalUpdata();
    }, 1000 * 60 * 2);
    this.setState({
      pageOperate: this.props?.operateKey || OPERATE_ENUM.OPERATE_STATION,
    });
  }

  // 组件加载之前
  updateOperateKey = (operateKey = '') => {
    this.setState({
      pageOperate: operateKey,
      chart: null,
    });
  };

  // 组件加载完毕
  getData = node => {
    if (this.state.pageOperate === OPERATE_ENUM.OPERATE_FAN_MATRIX && this.state.chart === node) {
      return;
    }
    this.setState(
      {
        chart: node,
      },
      () => {
        this.props.setAirForceData();
      },
    );
  };

  // 重置地图
  reset = async () => {
    await this.DeptView?.current?.map?.clearMap();
    await this.DeptView?.current?._onInitMap('updata');
    this.setState({
      chart: this.DeptView?.map || null,
    });
    let obj = {
      operateKey: OPERATE_ENUM.OPERATE_STATION,
    };
    this.props.changeStatus(obj);
  };

  render() {
    const { chart, pageOperate } = this.state;
    return (
      <div className={style.container} id="monitor">
        {chart ? (
          <ChartControl
            pageOperate={pageOperate}
            chart={chart}
            reset={() => this.reset()}
            {...this.props}
          />
        ) : null}

        {pageOperate === OPERATE_ENUM.OPERATE_STATION ? (
          <AirForce ref={this.DeptView} {...this.props} getData={node => this.getData(node)} />
        ) : null}
        {pageOperate === OPERATE_ENUM.OPERATE_DIAGRAM ? (
          <Wiring ref={this.WiringDiagram} {...this.props} getData={node => this.getData(node)} />
        ) : null}
        {pageOperate === OPERATE_ENUM.OPERATE_FAN_MATRIX ? (
          <FanMatrix
            childRef={this.DeptFanView}
            {...this.props}
            getData={node => this.getData(node)}
          />
        ) : null}
      </div>
    );
  }
}
Monitor.propTypes = {
  pageOperate: PropTypes.string,
  changeStatus: PropTypes.func,
  operateKey: PropTypes.node,
  setAirForceData: PropTypes.func,
};
