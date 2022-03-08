import React from 'react';
import style from './index.less';
import { Tooltip } from 'antd';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { ICON_LIST, ADD_AND_SUB, CHART_EVENT, TOOLTIP_LIST, COLOR_A0FB_LIST } from './helper';
import { iconUrl } from '@/pages/helper';
import QueueAnim from 'rc-queue-anim';
import Message from '#/components/Message';
import PropTypes from 'prop-types';
import _ from 'lodash';
import { isFullscreen, toggleFull } from '@/utils/useFullscreen';
const MyIcon = createFromIconfontCN({ scriptUrl: iconUrl });

const FS_CHANGE = ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange'];

export default class ChartControl extends React.Component {
  chart = this.props?.chart || null;
  zoom = 1;
  chartCenter = [];
  constructor(props) {
    super(props);
    this.state = {
      pageOperate: this.props?.pageOperate,
      defaultChartBounds: [],
      iconList: [],
      isFullsc: false,
    };
  }

  async componentDidMount() {
    this.setState({
      iconList: ICON_LIST.filter((_t) => _t.show.includes(this.state.pageOperate)),
    });
    if (this.state.pageOperate === CHART_EVENT.ENUM_DEPTVIEW) {
      this.chartCenter = this.chart && this.chart?.getCenter();
      this.chart && this.onCompleteMap();
      this.setState({
        defaultChartBounds: this.props?.chart?.getBounds()?.path || [],
      });
    }

    this.setFullscreen();
    FS_CHANGE.forEach((item) => {
      window.addEventListener(item, this.setFullscreen);
    });
  }

  componentWillUnmount() {
    FS_CHANGE.forEach((item) => {
      window.removeEventListener(item, this.setFullscreen);
    });
  }

  // 获取地图缩放大小
  async onCompleteMap() {
    this.chart &&
      this.chart?.on('complete', () => {
        // 监听缩放
        this.chart &&
          this.chart?.on('zoomchange', () => {
            this.zoom = this.chart && this.chart?.getZoom();
          });
      });
  }

  // 是否全屏
  setFullscreen = () => {
    this.setState({
      isFullsc: isFullscreen(),
    });
  };

  controlChange = (slide) => {
    let { pageOperate } = this.state;
    let { tabs } = this.props;
    let isMaxAndMin =
      slide?.type === CHART_EVENT.ENUM_ENLARGE || slide?.type === CHART_EVENT.ENUM_NARROW;

    if (slide.type === CHART_EVENT.ENUM_ISFULLSCREEN) {
      this.fullScreenChange();
    } else if (slide.type === CHART_EVENT.ENUM_RESET) {
      this.props.reset();
    } else if (slide.type === CHART_EVENT.ENUM_DEPTVIEW_AIRFORCE) {
      this.openSwitch(slide);
    } else if (
      slide.type === CHART_EVENT.ENUM_DEPTVIEW_MATRIX ||
      slide.type === CHART_EVENT.ENUM_DEPTVIEW_CIRCUIT
    ) {
      // TODO
      this.props.handelTabView(tabs.filter((_t) => _t?.deptViewType === slide?.current)[0]);
    } else if (slide.type === CHART_EVENT.ENUM_DEPTVIEW_CIRCUIT) {
      this.props.handelTabView(tabs.filter((_t) => _t?.deptViewType === slide?.current)[0]);
    } else if (slide.type === CHART_EVENT.ENUM_CAMERA) {
      Message.warning('此功能暂未开放');
    } else if (isMaxAndMin && pageOperate === CHART_EVENT.ENUM_DEPTVIEW) {
      this.AMapChange(slide);
    } else if (isMaxAndMin && pageOperate === CHART_EVENT.ENUM_WIRING) {
      this.wiringChange(slide);
    } else {
      Message.warning('此功能暂未开放');
    }
  };

  // 展开
  openSwitch = (slide = {}) => {
    let { iconList } = this.state;
    let _iconList = [...iconList];
    _iconList = _.map(_iconList || [], (_t) => {
      let _slide = { ..._t };
      if (_slide?.type === slide?.type) {
        _slide.isShowChildren = !_t?.isShowChildren;
      }
      return _slide;
    });
    this.setState({
      iconList: _iconList,
    });
  };

  // 全屏
  fullScreenChange = () => {
    let content = document.getElementById('containerAll');
    if (content) {
      const isFullsc = toggleFull(content);
      this.setState({
        isFullsc,
      });
    }
  };

  // 场站
  AMapChange = (data) => {
    this.zoom = this.chart && this.chart.getZoom();
    this.zoom += ADD_AND_SUB[data.type] ? 0.3 : -0.3;
    if (this.zoom >= 15 || this.zoom <= 9) {
      this.zoom = this.chart && this.chart.getZoom();
    }
    this.chart && this.chart.setZoom(this.zoom);
  };

  // 一次接线图
  wiringChange = (data) => {
    this.zoom = ADD_AND_SUB[data.type] ? 1.5 : 0.5;
    this.chart && this.chart?.scale(this.zoom);
  };

  // icon
  renderIcon = (slide = {}) => {
    const { isFullsc, pageOperate } = this.state;
    return (
      <MyIcon
        style={{
          fontSize: 16,
          color: (slide?.current === pageOperate && slide?.activedColor) || '',
        }}
        type={
          slide.type === CHART_EVENT.ENUM_ISFULLSCREEN
            ? isFullsc
              ? 'iconshouhui'
              : 'iconfangda'
            : slide.icon
        }
      />
    );
  };

  renderIconBox = (slide = {}) => {
    const { pageOperate } = this.state;
    return (
      <div
        className={`${style.csc_box} ${
          COLOR_A0FB_LIST.includes(slide?.type) ? style.csc_A0FBbox : ''
        }`}
        onClick={() => this.controlChange(slide)}
        style={{
          ...slide.style,
          borderRadius:
            !slide?.isShowChildren && (slide?.show || []).includes(pageOperate)
              ? 5
              : slide.style.borderRadius,
        }}
        key={slide?.icon}
      >
        {TOOLTIP_LIST.includes(slide?.type) ? (
          <Tooltip placement={slide?.position || 'right'} title={slide?.text || ''}>
            {this.renderIcon(slide)}
          </Tooltip>
        ) : (
          this.renderIcon(slide)
        )}
      </div>
    );
  };

  render() {
    const { pageOperate, iconList } = this.state;
    return (
      <div
        className={`${style.chartControl} ${
          pageOperate === CHART_EVENT.ENUM_DEPTFANVIEW ? style.chartControlB : style.chartControlT
        }`}
      >
        {(iconList || []).map((item, index) => {
          const _isShowChildren = item?.isShowChildren;
          return (
            <div key={index} className={`${style.chartControl_slide}`}>
              {this.renderIconBox(item)}
              {_isShowChildren && (
                <div
                  className={style.chartControl_mask}
                  onClick={this.openSwitch.bind(this, item)}
                />
              )}
              <QueueAnim className={style.switch_tab} type={['left', 'left']} duration={200}>
                {_isShowChildren ? (
                  <div key="chart_control" className={style.chartControl_slide_container}>
                    {(item?.children || []).map((_t) => {
                      return this.renderIconBox(_t);
                    })}
                  </div>
                ) : null}
              </QueueAnim>
            </div>
          );
        })}
      </div>
    );
  }
}
ChartControl.propTypes = {
  chart: PropTypes.oneOfType([PropTypes.object, PropTypes.bool]),
  pageOperate: PropTypes.string,
  reset: PropTypes.func,
  tabs: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  handelTabView: PropTypes.func,
};
