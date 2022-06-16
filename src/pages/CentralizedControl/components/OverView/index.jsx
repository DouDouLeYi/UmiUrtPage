import React from 'react';
import style from './index.less';
import emitter from '#/utils/events';
import Empty from '#/components/Empty/index';
import { ImageRes } from '@/assets/img/control/index';
import _ from 'lodash';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { _renderMarkerContent } from './helper';
import { ThemeContext } from '@/pages/CentralizedControl/helper';

let Map = null;
try {
  Map = AMap?.Map;
} catch (e) {
  // console.log(Map)
}
const NumsList = ['01002039'];
class OverView extends React.Component {
  static contextType = ThemeContext;
  aMap = null;
  layer = null;
  polygon = null;
  markers = {};
  timers = null;
  constructor(props) {
    super(props);
    this.state = {
      isSetBounds: true,
      assetObj: { ...(currency?.assetObj || {}) },
    };
    this._getOverViewVisualMapData = this.getOverViewVisualMapData.bind(this);
    this._getOverViewMqttData = this.getOverViewMqttData.bind(this);
  }

  async componentDidMount() {
    emitter.on('visualMapData', this._getOverViewVisualMapData);
    emitter.on('onDeptDatas', this._getOverViewMqttData);
    this.onInitMap();
  }

  componentWillUnmount() {
    this.aMap && this.aMap.destroy();
    emitter.off('onDeptDatas', this._getOverViewVisualMapData);
    emitter.off('visualMapData', this._getOverViewMqttData);
    clearTimeout(this.timers);
  }

  // 主视图位置、大小发生改变
  getOverViewVisualMapData = (obj = {}) => {
    this.ovSetBounds(obj?.bounds?.path || []);
  };

  // mqtt更新
  getOverViewMqttData = () => {
    let _assetObj = { ...(this.state.assetObj || {}) };
    Object.keys(currency?.assetObj || {})?.forEach((s) => {
      const slide = currency?.assetObj[s] || {};
      if (_assetObj[s] && slide?.manageStatus !== _assetObj[s]?.manageStatus) {
        _assetObj[s].manageStatus = slide?.manageStatus;
        this.upDataMarker(slide);
      }
    });
    this.setState({
      assetObj: _assetObj,
    });
  };

  // 更新点标记
  upDataMarker(slide = {}) {
    this.markers[slide?.assetNum]?.setContent(_renderMarkerContent(slide));
  }

  async onInitMap() {
    this.aMap = new Map('AMapOverView', {
      resizeEnable: true,
      mapStyle: 'amap://styles/f88cc00192bb72c7bf925905311750b3', // 地图样式
      showLabel: true,
      viewMode: '3D',
      pitchEnable: true,
      dragEnable: false,
      zoomEnable: false, // 禁止缩放
      zooms: NumsList.includes(Object.keys(this.context?.selectDeptObj)[0] || '')
        ? [11, 11]
        : [10, 10],
      features: ['bg', 'road'],
    });
    await this._complete();
  }

  // 添加一个遮罩
  _complete = async () => {
    await this._markers();
    this.polygon = new AMap.Polygon({
      path: this.context.amapBounds || [],
      map: this.aMap,
      strokeOpacity: 1,
      fillOpacity: 0,
      bubble: false,
      draggable: true,
    });

    this.polygon.on('dragging', (e) => {
      emitter.emit('overViewMapData', { lng: e.lnglat?.lng || '0', lat: e.lnglat?.lat || '0' });
    });

    this.aMap &&
      this.aMap.on('click', (e) => {
        let lng = e.lnglat.getLng(),
          lat = e.lnglat.getLat();
        emitter.emit('overViewMapData', { lng: lng, lat: lat, click: true });
      });
  };

  // 点标记
  _markers = () => {
    this.layer = new AMap.LabelsLayer({
      zooms: [11, 15],
      zIndex: 1000,
      collision: false,
      animation: false,
    });
    this._setMarkersAttribute();
  };

  // 设置点标记属性
  _setMarkersAttribute = () => {
    let data = Object.values(currency?.assetObj || {});

    _.map(data || [], (slide) => {
      const { assetNum = '', longitude = '0', latitude = '0' } = slide;
      const lnglat = [longitude, latitude];
      let marker = new AMap.Marker({
        map: this.aMap,
        position: lnglat,
        offset: new AMap.Pixel(-1, -2),
        extData: {
          lnglat,
          id: assetNum,
        },
        content: _renderMarkerContent(slide),
      });
      this.markers[assetNum] = marker;
      this.layer.add(marker);
    });

    this.aMap.setFitView();
  };

  ovSetBounds = (bounds) => {
    this.polygon && this.polygon?.setPath(bounds || []);
  };

  render() {
    return (
      <div className={style.container}>
        {Map ? (
          <div className={`${style.container_overView}`} id="AMapOverView" />
        ) : (
          <Empty isLight={true} description="地图加载失败" icon={ImageRes.drak_error} />
        )}
      </div>
    );
  }
}

export default OverView;
