import React from 'react';
import style from './index.less';
import PropTypes from 'prop-types';
import { REVEAL_DATA } from '../../helper';
import { connect } from 'dva';
import emitter from '#/utils/events';
import Empty from '#/components/Empty/index';
import { ImageRes } from '@/assets/img/control/index';
import _ from 'lodash';

let Map = null;
try {
  Map = AMap?.Map;
} catch (e) {
  // console.log(Map)
}

@connect(
  ({ airforce, centralized }) => ({
    AMapData: airforce?.AMapData,
    deptNum: centralized?.deptNum || '',
  }),
  null,
  null,
  { forwardRef: true },
)
export default class OverView extends React.Component {
  aMap = null;
  layer = null;
  polygon = null;
  markers = new window.Map();
  timers = null;
  initTimers = null;
  constructor(props) {
    super(props);
    this.state = {
      isSetBounds: true,
    };
  }

  async componentDidMount() {
    await emitter.on('OverViewRefreshAMap', this.refreshAMap.bind(this));
    if (!Map || !Object.keys(this.props.AMapData?.allData || {})?.length) return;

    this.initTimers = setTimeout(() => {
      this._onInitMap();
    }, 200);
    emitter.on('overViewAMap', this.changeMqttData.bind(this));
  }

  componentWillUnmount() {
    this.aMap && this.aMap.destroy();
    clearTimeout(this.timers);
    clearTimeout(this.initTimers);
    emitter.off('overViewAMap', this.changeMqttData.bind(this));
    emitter.off('OverViewRefreshAMap', this.refreshAMap.bind(this));
  }

  async refreshAMap(amap = null) {
    Map = amap;
  }

  changeMqttData(slide = {}) {
    const _assetNum = slide?.assetNum;
    this.markers
      ?.get(_assetNum)
      ?.setContent(
        this._renderMarkerContent({ ...(this.props.AMapData?.allData[_assetNum] || {}) }),
      );
  }

  setAMapBounds = (obj = {}) => {
    this.timers = setTimeout(() => {
      this.ovSetBounds(obj?.AMapBounds || []);
    }, 300);
  };

  handelReset = data => {
    _.map(data || [], _t => {
      const _assetNum = _t?.deviceData?.assetNum;
      const _markerSlide = this.markers?.get(_assetNum);
      if (_assetNum === _markerSlide?.getExtData()?.id) {
        _markerSlide?.setContent(this._renderMarkerContent(_t));
      }
    });
  };

  ovSetBounds = bounds => {
    this.polygon && this.polygon?.setPath(bounds?.path || []);
  };

  async _onInitMap() {
    const idList = ['01002039'];
    this.aMap = new Map('OverView', {
      resizeEnable: true,
      mapStyle: 'amap://styles/f88cc00192bb72c7bf925905311750b3', // 地图样式
      showLabel: true,
      viewMode: '3D',
      pitchEnable: true,
      dragEnable: false,
      zoomEnable: false, // 禁止缩放
      zooms: idList.includes(this.props?.deptNum) ? [11, 11] : [10, 10],
      features: ['bg', 'road', '', ''], // ['bg', 'road', 'building', 'point']
    });
    await this._complete();
  }

  _complete = async () => {
    await this._markers();
    this.polygon = new AMap.Polygon({
      path: this.props.AMapBounds?.path || [], //以点的坐标创建一个隐藏的多边形
      map: this.aMap,
      strokeOpacity: 1, //透明
      fillOpacity: 0, //透明
      bubble: false, //事件穿透到地图
      draggable: true,
    });

    this.polygon.on('dragging', e => {
      this.props.sendLnglat(e.lnglat, true);
    });

    // this.polygon.on("mousedown", () => {
    //   this.setState({
    //     isSetBounds: false
    //   })
    // });
    //
    // this.polygon.on("mouseup", () => {
    //   this.setState({
    //     isSetBounds: true
    //   }, () => {
    //     console.log(this.polygon, 92)
    //   })
    // });

    this.aMap &&
      this.aMap.on('click', e => {
        let lng = e.lnglat.getLng(),
          lat = e.lnglat.getLat();
        this.props.sendLnglat({
          lng,
          lat,
        });
      });
  };

  _markers = () => {
    this.layer = new AMap.LabelsLayer({
      zooms: [11, 15],
      zIndex: 1000,
      // 开启标注避让，默认为开启，v1.4.15 新增属性
      collision: false,
      // 开启标注淡入动画
      animation: false,
    });
    this._setMarkersAttribute();
  };

  _setMarkersAttribute = () => {
    let data = [...Object.values(this.props.AMapData?.allData || {})];

    _.map(data || [], _t => {
      const _assetNum = _t?.deviceData?.assetNum;
      let lnglat = [_t?.deviceData?.longitude || '0', _t?.deviceData?.latitude || '0'];
      let marker = new AMap.Marker({
        map: this.aMap,
        position: lnglat,
        offset: new AMap.Pixel(-1, -2),
        extData: {
          lnglat,
          id: _assetNum,
        },
        content: this._renderMarkerContent({ ..._t }),
      });
      this.markers.set(_assetNum, marker);
      this.layer.add(marker);
    });

    this.aMap.setFitView();
  };

  _renderMarkerContent = (slide = {}) => {
    let domStr = `<div class="${style.marker}" style="background: ${(slide?.deviceData?.state &&
      REVEAL_DATA[slide?.deviceData?.state]?.color) ||
      REVEAL_DATA.run.color};"></div>`;
    return domStr;
  };

  render() {
    return (
      <div className={style.OverView_container} id="OverView_container">
        {Map ? (
          <div className={`${style.OverView}`} id="OverView" />
        ) : (
          <Empty isLight={true} description="地图加载失败" icon={ImageRes.drak_error} />
        )}
      </div>
    );
  }
}

OverView.propTypes = {
  sendLnglat: PropTypes.func,
  data: PropTypes.array,
  AMapData: PropTypes.array,
  lng: PropTypes.string,
  lat: PropTypes.string,
  AMapBounds: PropTypes.object,
  deptNum: PropTypes.node,
};
