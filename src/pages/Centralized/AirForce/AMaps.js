import {
  CLASS_NAME,
  ISSHOW_MARKERINFO,
  ISSHOW_MARKERINFO_CLICK,
  handelSelectData,
  CONTROL_LABEL,
  CONTROL_TYPE,
  MARKER_LABEL_ICON,
} from './helper';
import {
  _renderMarkerContent,
  _renderMarkerLabel,
  _renderInfo,
  setEventNum,
  enTypeCurData,
} from './AMapsHtml';
import {
  OPERATE_ENUM,
  STATIC_PARAMS,
  EVENT_ENUM,
  CONTROL_EVENT_ENUM,
} from '@/pages/Centralized/helper';
import { EVENT_TYPE_KEY } from '@/pages/Centralized/AirForce/components/EventFlow/helper';
import { statistical } from '@/utils/statistical';
import styles from './AMaps.less';
import emitter from '#/utils/events';
import FanDetail from '@/pages/Centralized/AirForce/components/FanDetail'; // 风机
import BoosterStationModal from '@/pages/Centralized/AirForce/components/BoosterStationModal'; // 升压站
import hocModal from '@/components/ModalHoc';
import _ from 'lodash';

let Map = null;
try {
  Map = AMap?.Map;
} catch (e) {
  // console.log(Map)
}

class AMaps {
  __data__ = []; // 地图设备列表
  __map__ = null; // 地图实例
  __props__ = {}; // props
  __zoom__ = 6; // 缩放大小
  __markers__ = new window.Map(); // 设备实例列表
  __controlSelectEvent__ = []; // 控制台选中事件
  __reveal__ = {}; // 设备状态筛选
  __layer__ = null; // 标记点
  __cluster__ = {}; // 聚合点
  __polygon__ = null; // 多边形
  __infoWindow__ = null; // 浮窗
  __overMarkerId__ = ''; // 划入标记点的id
  __isShowEquipmentInner__ = ''; // 设备展示的value
  __isShowEquipmentInnerUnit__ = ''; // 设备展示的value的单位
  __AMapCenter__ = null;
  __AMapBounds__ = null;
  __selectIsClick__ = {};
  __TYPENAME__ = {};
  __ENTYPE__ = null;

  constructor() {
    emitter.on('checkReveal', (obj) => {
      this.__reveal__ = obj;
      let positionList = [];
      this.__props__ && this.__props__?.changeStatus({});
      this.__map__ && this.__map__?.clearInfoWindow();

      _.map(this.__data__, (_v) => {
        if (JSON.stringify(obj) === '{}') {
          positionList.push([_v?.deviceData?.longitude, _v?.deviceData?.latitude]);
        }
        if (STATIC_PARAMS.STATIC_GENERATES.includes(_v?.type)) {
          // 如果是风机
          if (_v?.deviceData?.state === obj?.type) {
            positionList.push([_v?.deviceData?.longitude, _v?.deviceData?.latitude]);
          }
          let markerClick = !Object.keys(obj).length
            ? ISSHOW_MARKERINFO.default
            : _v?.deviceData?.state === obj?.type
            ? ISSHOW_MARKERINFO.true
            : ISSHOW_MARKERINFO.false;
          let _assetNum = _v?.deviceData?.assetNum;
          let _slide = this.__markers__.get(_assetNum);
          _slide?.setExtData({
            ..._slide.getExtData(),
            markerClick,
            curData: { ..._v },
          });
          let params = {
            curData: _v,
            className: CLASS_NAME.MARKER_CONTENT_MAX,
            markerIsShow: markerClick,
            selectIsClick: this.__selectIsClick__,
            enTypeEnum: this.__ENTYPE__,
            equipmentInner: this.__isShowEquipmentInner__,
            equipmentUnit: this.__isShowEquipmentInnerUnit__,
          };
          _slide.setContent(_renderMarkerContent(params));
          _slide.setOffset(
            _v?.deviceData?.state === obj?.type
              ? new AMap.Pixel(-18, -22)
              : new AMap.Pixel(-15, -15),
          );
          this.__markers__.set(_assetNum, _slide);
        }
      });
      this.__cluster__ && this.__cluster__.refresh();
      this.setFitViewPol(positionList);
    });
  }

  /**
   * 地图初始化
   * @param data 设备列表
   * @param isInit
   * @param props
   */
  async _onInit(data = [], isInit = false, upDataMap, props = {}) {
    Map = Map || upDataMap;
    this.__data__ = data;
    this.__props__ = props;

    this.__map__ = new Map('myMap', {
      resizeEnable: true,
      mapStyle: 'amap://styles/f88cc00192bb72c7bf925905311750b3', // 地图样式
      showLabel: true,
      viewMode: '3D',
      zooms: [11, 15],
      maxPitch: 0,
      rotation: 0,
      pitchEnable: true,
      rotateEnable: false,
      features: ['bg', 'road', '', ''], // ['bg', 'road', 'building', 'point']
    });
    await this._complete();

    !isInit && this.__map__?.remove([...(this.__markers__.values() || [])]);
    return this.__map__;
  }

  // 地图加载完成
  _complete = async () => {
    await this._markers();
    // 地图缩放拖动
    if (this.__map__) {
      this.__props__?.sendZoom(this.__map__?.getZoom(), 'init');
      this.__map__.on('zoomchange', () => {
        this.__map__?.clearInfoWindow();
        this.__zoom__ = this.__map__?.getZoom();
        this.__props__?.sendZoom(this.__zoom__);
        emitter.emit('OverViewRefreshAMap', Map);

        this.__props__?.sendCenter(this.__map__?.getCenter(), this.__map__?.getBounds());
        if (this.__zoom__ >= 15) this.__map__?.setZoom(16);
        else if (this.__zoom__ <= 9) this.__map__?.setZoom(3);
      });
      this.__map__.on('dragging', () => {
        this.__props__?.sendCenter(this.__map__?.getCenter(), this.__map__?.getBounds());
      });
    }
    this.__AMapCenter__ = this.__map__?.getCenter();
    this.__AMapBounds__ = this.__map__?.getBounds();
  };

  // 标记点
  _markers = async () => {
    this.__layer__ = new AMap.LabelsLayer({
      zIndex: 1000,
      collision: false,
      animation: true,
    });

    await this._setMarkersAttribute();
    if (this.__props__?.resetType) {
      emitter.emit('setReveal', {});
    }
    this.__props__?.getData(this.__map__);
  };

  // 设置标记点属性
  async _setMarkersAttribute() {
    _.map(this.__data__ || [], (_d) => {
      let lng = _d?.deviceData?.longitude || '0',
        lat = _d?.deviceData?.latitude || '0';
      let lnglat = [lng, lat];
      let params = {
        curData: _d,
        className: CLASS_NAME.MARKER_CONTENT_MAX,
        markerIsShow: ISSHOW_MARKERINFO.default,
        selectIsClick: this.__selectIsClick__,
        enTypeEnum: this.__ENTYPE__,
        equipmentInner: this.__isShowEquipmentInner__,
        equipmentUnit: this.__isShowEquipmentInnerUnit__,
      };
      let marker = new AMap.Marker({
        map: this.__map__,
        position: lnglat,
        offset: new AMap.Pixel(-15, -15),
        extData: {
          lnglat,
          markerClick: ISSHOW_MARKERINFO.default, // 选中状态
          isShow: true, // 是否展示
          curData: _d || {}, // 当前数据
        },
        zIndex: -100,
        content: _renderMarkerContent(params),
      });

      //鼠标事件：信息窗体
      AMap.event.addListener(marker, 'click', () => {
        const arr =
          this.__data__?.filter((n) => n?.deviceData?.assetNum === _d?.deviceData?.assetNum) || [];
        emitter.emit('setReveal', {});
        this._clickMakerSlide(arr[0], marker.getExtData()?.markerClick);
      });
      AMap.event.addListener(marker, 'dblclick', () => {
        const arr =
          this.__data__?.filter((n) => n?.deviceData?.assetNum === _d?.deviceData?.assetNum) || [];
        const { deviceData = {}, type = '' } = arr[0];
        const { assetNum = '' } = deviceData;
        const _isG = type === CONTROL_TYPE.G.key;

        let xdyx = (deviceData?.eventInfo || []).some(
          (_t) => _t?.eventType === EVENT_ENUM.ENUM_XDYX,
        );
        hocModal.show(
          {
            title: _isG ? `${deviceData?.name || ''}风机` : '升压站',
            fanSlide: {
              deviceKey: type && CONTROL_TYPE[type]?.enum,
              fanId: assetNum,
              limitRun: xdyx,
              operateKey: OPERATE_ENUM.OPERATE_STATION,
              xdyx,
            },
            type: 'realTime',
            _eventSelectData: {
              eventState: STATIC_PARAMS.STATIC_NOTELIMINATED,
              eventType: CONTROL_EVENT_ENUM.FaultEn,
              assetNum: assetNum,
            },
            _otherParams: { deptNum: this.__props__.deptNum || '' },
            _props: {
              pageType: 'tabs',
              id: '',
              realState: deviceData?.realState || '',
              state: deviceData?.state || '',
              dicUrl: '/new-control/secondary/asset',
            },
            displaySelectList: [
              EVENT_TYPE_KEY.SECONDARY_HEAD_TYPE,
              EVENT_TYPE_KEY.SECONDARY_HEAD_STATE,
              EVENT_TYPE_KEY.TIME,
            ],
          },
          _isG ? FanDetail : BoosterStationModal,
        );
      });
      AMap.event.addListener(marker, 'mouseover', () => {
        const arr =
          this.__data__?.filter((n) => n?.deviceData?.assetNum === _d?.deviceData?.assetNum) || [];
        let markerClick = marker.getExtData().markerClick;
        if (arr.length > 0 && markerClick !== ISSHOW_MARKERINFO.false) {
          this.__overMarkerId__ = _d?.deviceData?.assetNum;
          this._setInfo(marker, arr[0]);
        }
      });
      AMap.event.addListener(marker, 'mouseout', () => {
        this.__overMarkerId__ = '';
        this.__map__ && this.__map__?.clearInfoWindow();
      });

      this.__layer__.add(marker);
      this.__markers__.set(_d?.deviceData?.assetNum, marker);
    });
    await this.setFitViewPol();
    await this._polymerization();
    if (this.__map__) {
      await this.__map__?.setFitView();
      await this.__map__?.on('click', (ev) => this._mapClick(ev));
    }
    // this._contextMenu();
    // this.__map__.on('click', ev => this._mapClick(ev));
  }

  // 点击标记点
  _clickMakerSlide = (curData = {}, bool = ISSHOW_MARKERINFO.false) => {
    statistical('地图', '点击', CONTROL_TYPE[curData.type]?.keyName || '');

    let markerStatus;

    _.map(this.__data__ || [], (item) => {
      let isTrue = item?.deviceData?.assetNum === curData?.deviceData?.assetNum;

      markerStatus = Object.keys(this.__reveal__).length
        ? isTrue
          ? ISSHOW_MARKERINFO.true
          : ISSHOW_MARKERINFO.false
        : ISSHOW_MARKERINFO_CLICK[bool];
      if (isTrue) {
        let xdyx = (item?.deviceData?.eventInfo || []).some(
          (_t) => _t?.eventType === EVENT_ENUM.ENUM_XDYX,
        );
        let obj = {
          operateKey: OPERATE_ENUM.OPERATE_STATION,
          deviceKey: curData?.type && CONTROL_TYPE[curData?.type]?.enum,
          fanId: curData?.deviceData?.assetNum || '',
          xdyx,
        };
        this.__props__.changeStatus(markerStatus === ISSHOW_MARKERINFO.true ? obj : {});
        this.setMarker({ markerClick: markerStatus, slide: item });
      } else {
        markerStatus = Object.keys(this.__reveal__).length
          ? markerStatus === ISSHOW_MARKERINFO.false
            ? ISSHOW_MARKERINFO.false
            : ISSHOW_MARKERINFO.default
          : markerStatus === ISSHOW_MARKERINFO.true
          ? ISSHOW_MARKERINFO.false
          : ISSHOW_MARKERINFO.default;
        this.setMarker({ markerClick: markerStatus, slide: item });
      }
    });
    this.__cluster__ && this.__cluster__.refresh();
    this.__reveal__ = {};
  };
  // 修改标记点属性
  setMarker = ({ markerClick = {}, slide = {} }) => {
    let _assetNum = slide?.deviceData?.assetNum;
    let markerSlide = this.__markers__.get(_assetNum);
    let params = {
      curData: slide,
      className:
        this.__controlSelectEvent__?.indexOf(slide.type) >= 0 ? CLASS_NAME.MARKER_CONTENT_MAX : '',
      markerIsShow: markerClick,
      selectIsClick: this.__selectIsClick__,
      enTypeEnum: this.__ENTYPE__,
      equipmentInner: this.__isShowEquipmentInner__,
      equipmentUnit: this.__isShowEquipmentInnerUnit__,
    };
    markerSlide?.setExtData({
      ...markerSlide?.getExtData(),
      markerClick,
      curData: { ...slide },
    });
    markerSlide?.setContent(_renderMarkerContent(params));
    markerSlide?.setOffset(
      markerSlide?.getExtData()?.markerClick === ISSHOW_MARKERINFO.true
        ? new AMap.Pixel(-18, -22)
        : new AMap.Pixel(-15, -15),
    );
    this.__markers__.set(_assetNum, markerSlide);
  };

  //实例化信息窗体
  _setInfo(marker, curData) {
    let params = {
      name: CLASS_NAME.CUSTOM_INFO,
      curData,
      selectIsClick: this.__selectIsClick__,
      enTypeEnum: this.__ENTYPE__,
    };
    this.__infoWindow__ = new AMap.InfoWindow({
      isCustom: true, //使用自定义窗体
      anchor: 'top-left',
      content: _renderInfo(params),
      offset: new AMap.Pixel(16, -13),
    });

    this.__infoWindow__.open(this.__map__, marker?.getPosition());
  }

  /**
   * 地图以设备为例展示全部
   * @param positions 所有风机的经维护
   */
  setFitViewPol = (positions) => {
    this.__polygon__ && this.__polygon__?.hide();
    let _positions = positions?.length
      ? [...positions]
      : _.map(this.__data__ || [], (_d) => [_d?.deviceData?.longitude, _d?.deviceData?.latitude]);
    this.__polygon__ = new AMap.Polygon({
      path: _positions, //以点的坐标创建一个隐藏的多边形
      map: this.__map__,
      strokeOpacity: 0, //透明
      fillOpacity: 0, //透明
      bubble: true, //事件穿透到地图
    });

    if (this.__map__) {
      this.__map__?.add(this.__polygon__);
      // 缩放地图到合适的视野级别
      this.__map__?.setFitView([this.__polygon__]);
      this.__props__?.sendCenter(this.__map__?.getCenter(), this.__map__?.getBounds());
    }
  };

  // 点聚合
  _polymerization = () => {
    this.__cluster__ = new AMap.MarkerClusterer(
      this.__map__,
      [...(this.__markers__.values() || [])],
      {
        gridSize: 40,
        minClusterSize: 2,
        renderClusterMarker: (e) => e.marker.setContent(this._renderClusterMarker(e)),
      },
    );
  };
  _renderClusterMarker = (context) => {
    let revelNum = 0,
      eventNum = {},
      enType = [];
    const sortList = Object.keys(MARKER_LABEL_ICON);
    context?.markers?.length &&
      context?.markers.forEach((item) => {
        let contextSlide = this.__markers__.get(item?.getExtData()?.curData?.deviceData?.assetNum);
        if (contextSlide.getExtData().isShow) {
          revelNum += 1;
        }
        let curData = contextSlide.getExtData()?.curData;
        let eNum = setEventNum({
          curData,
          selectIsClick: this.__selectIsClick__,
          enTypeEnum: this.__ENTYPE__,
        });
        _.map(Object.keys(eNum) || [], (_n) => {
          if (eventNum[_n]) {
            eventNum[_n] += eNum[_n];
          } else {
            eventNum[_n] = eNum[_n];
          }
        });
        let eEventType = enTypeCurData({ curData, enTypeEnum: this.__ENTYPE__ })?.enType || [];
        enType = [...new window.Set([].concat(enType, eEventType))];
      });
    enType.sort((a, b) => sortList.indexOf(a) - sortList.indexOf(b));
    let isO =
      context?.markers?.length &&
      context?.markers.every((item) => {
        let contextSlide = this.__markers__.get(item?.getExtData()?.curData?.deviceData?.assetNum);
        return contextSlide.getExtData().markerClick === ISSHOW_MARKERINFO.false;
      });
    let params = {
      curData: {},
      isTest: ISSHOW_MARKERINFO.default,
      eventNum,
      enType,
      isPol: context?.markers?.length ? true : false,
      selectIsClick: this.__selectIsClick__,
      equipmentInner: this.__isShowEquipmentInner__,
      equipmentUnit: this.__isShowEquipmentInnerUnit__,
    };
    return `
      <div class="${styles.cluster_marker} ${isO ? styles.cluster_marker_o : ''}">${revelNum}${
      Object.keys(eventNum)?.length ? _renderMarkerLabel(params) : ''
    }</div>
    `;
  };

  // 事件流程推送
  _getScheduleMqttData = (obj = {}) => {
    _.map(this.__data__ || [], (_t, i) => {
      _.map(_t?.deviceData?.eventInfo || [], (_v, _i) => {
        if (obj?.eventInfoId === _v?.id) {
          _t.deviceData.eventInfo[_i] = { ..._v, ...obj };
          this._setMarkerLabels(_t, i);
        }
      });
    });
  };

  // 风机数据推送
  _getMqttData = (data = []) => {
    _.map(this.__data__ || [], (_t, i) => {
      _.map(data || [], (_v) => {
        let assetNum = _t?.deviceData?.assetNum;
        if (assetNum === _v?.assetNum && _v?.code) {
          _t.deviceData[_v?.code] = _v?.val || '';
          this._setMarkerLabels(_t, i);
        }
      });
    });
  };

  // 事件推送
  _getSingleMqttData = (obj = {}) => {
    this.__data__ = _.map(this.__data__ || [], (_t, i) => {
      let slide = { ..._t };
      let assetNum = _t?.deviceData?.assetNum;
      if (assetNum === obj?.deviceData?.assetNum) {
        slide = { ...obj };
        this._setMarkerLabels(slide, i);
      }
      return slide;
    });
    this.__cluster__ && this.__cluster__.refresh();
  };

  _setMarkerLabels = async (item) => {
    let _assetNum = item?.deviceData?.assetNum;
    let markerSlide = this.__markers__.get(_assetNum);
    markerSlide?.setExtData({
      ...markerSlide?.getExtData(),
      eventInfo: item?.deviceData?.eventInfo || [],
      curData: { ...item },
    });
    this.__markers__.set(_assetNum, markerSlide);
    let assetNum = item?.deviceData?.assetNum;
    let params = {
      curData: item,
      className:
        this.__controlSelectEvent__?.indexOf(item.type) >= 0 ? CLASS_NAME.MARKER_CONTENT_MAX : '',
      markerIsShow: markerSlide?.getExtData()?.markerClick,
      selectIsClick: this.__selectIsClick__,
      enTypeEnum: this.__ENTYPE__,
      equipmentInner: this.__isShowEquipmentInner__,
      equipmentUnit: this.__isShowEquipmentInnerUnit__,
    };
    let infoParams = {
      name: CLASS_NAME.CUSTOM_INFO,
      curData: item,
      selectIsClick: this.__selectIsClick__,
      enTypeEnum: this.__ENTYPE__,
    };
    await markerSlide.setContent(_renderMarkerContent(params));
    (await this.__overMarkerId__) === assetNum &&
      this.__infoWindow__ &&
      this.__infoWindow__.setContent(_renderInfo(infoParams));
  };

  // 获取控制台数据
  _getSelectData = async (data) => {
    let obj = handelSelectData(data);
    this.__TYPENAME__ = obj.TYPE_NAME;
    this.__ENTYPE__ = obj.EN_TYPE;
    this.__selectIsClick__ = obj.selectIsClick;
    _.map(data || {}, async (item) => {
      if (item?.clickStatus && item?.tagName && CONTROL_LABEL[item?.tagName]) {
        item?.tagName && (await this[item.tagName](item));
      }
    });
    await this.markersIsShow();
    this._closeInfoWindow();
  };

  setMarkerData = (data = []) => {
    this.__data__ = [...data];
  };

  markersIsShow = () => {
    this.__data__?.length &&
      this.__data__.forEach(async (val) => {
        let _assetNum = val?.deviceData?.assetNum;
        let marker = this.__markers__.get(_assetNum);
        if (this.__controlSelectEvent__?.indexOf(val.type) >= 0) {
          this.__cluster__ && this.__cluster__.addMarker(marker);
        } else {
          this.__cluster__ && this.__cluster__.removeMarker(marker);
        }
        let params = {
          curData: val,
          className:
            this.__controlSelectEvent__?.indexOf(val.type) >= 0
              ? CLASS_NAME.MARKER_CONTENT_MAX
              : '',
          markerIsShow: marker.getExtData().markerClick,
          selectIsClick: this.__selectIsClick__,
          enTypeEnum: this.__ENTYPE__,
          equipmentInner: this.__isShowEquipmentInner__,
          equipmentUnit: this.__isShowEquipmentInnerUnit__,
        };
        marker.setContent(_renderMarkerContent(params));
        marker.setExtData({
          ...marker.getExtData(),
          isShow: this.__controlSelectEvent__?.indexOf(val.type) >= 0 ? true : false,
          curData: { ...val },
        });
        this.__markers__.set(_assetNum, marker);
      });
  };

  //关闭信息窗体
  _closeInfoWindow() {
    this.__map__ && this.__map__.clearInfoWindow();
  }

  // 卸载地图
  _onDestroy() {
    this.__map__ && this.__map__.destroy();
    this.__map__ && this.__map__.off('dragging');
  }

  _sendLnglat = (lnglat) => {
    this.__map__ && this.__map__.setCenter([lnglat?.lng || 0, lnglat?.lat || 0]);
  };

  // 地图click
  _mapClick = () => {
    emitter.emit('setReveal', {});
    if (Object.keys(this.__reveal__)?.length) {
      this.setFitViewPol();
      this.__reveal__ = {};
    }
    this.__props__.changeStatus({});
    this._clickMakerSlide({}, ISSHOW_MARKERINFO.true);
  };

  // 风机函数
  DeviceEn = (data = []) => {
    this.__controlSelectEvent__ = [];
    data?.children?.length &&
      data.children.forEach((item) => {
        if (item?.clickStatus) {
          this.__controlSelectEvent__.push(item.tagName || '');
          if (item.tagName === CONTROL_TYPE?.G?.key) {
            let slide = item.children?.length && item.children.filter((val) => val?.clickStatus);
            this.__isShowEquipmentInner__ = slide?.length ? slide[0]?.tagName : '';
            this.__isShowEquipmentInnerUnit__ = slide?.length ? slide[0]?.unitName : '';
          }
        } else if (!item?.clickStatus && item.tagName === CONTROL_TYPE?.G?.key) {
          this.__props__.changeStatus({});
          emitter.emit('setReveal', {});
          this.__data__?.length &&
            this.__data__.forEach(async (v) => {
              let _assetNum = v?.deviceData?.assetNum;
              let marker = this.__markers__.get(v?.deviceData?.assetNum);
              let params = {
                curData: v,
                className: CLASS_NAME.MARKER_CONTENT,
                markerIsShow: ISSHOW_MARKERINFO.default,
                selectIsClick: this.__selectIsClick__,
                enTypeEnum: this.__ENTYPE__,
                equipmentInner: this.__isShowEquipmentInner__,
                equipmentUnit: this.__isShowEquipmentInnerUnit__,
              };
              marker.setContent(_renderMarkerContent(params));
              marker.setExtData({
                ...marker.getExtData(),
                markerClick: ISSHOW_MARKERINFO.default,
                isShow: true,
                curData: { ...v },
              });

              this.__markers__.set(_assetNum, marker);
            });
        }
      });
  };

  // 事件函数
  EventEn = () => {
    this.__cluster__ && this.__cluster__.refresh();
  };
}

const _AMaps = new AMaps();
export default _AMaps;
