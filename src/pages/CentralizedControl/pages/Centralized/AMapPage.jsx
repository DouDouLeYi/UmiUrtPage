import React from 'react';
import styles from './style.less';
import VisualMap from '#/components/VisualMap';
import Empty from '#/components/Empty/index';
import { currency } from '@/pages/CentralizedControl/js/currency';
import {
  REVEAL_DATA,
  SecondPagesCodeStyleModal,
  selectDeptMenuCodeModal,
} from '@/pages/CentralizedControl/helper';
import {
  _renderMarkerContent,
  _renderMarkerInfo,
  _renderPolymerizationContent,
} from '@/pages/CentralizedControl/js/amap';
import ControlBooth from '@/pages/CentralizedControl/pages/MicroPage/ControlBooth';
import emitter from '#/utils/events';
import hocModal from '@/components/ModalHoc';
import { ImageRes } from '@/assets/img/control';
import { sideCodeModal } from '@/pages/CentralizedControl/pages/Side/helper';

class AMapPage extends React.Component {
  VisualMapRef = React.createRef();
  deptN = '';
  timer = null;
  constructor(props) {
    super(props);
    const { selectDeptObj = {}, menuCode = '' } = this.props;
    this.deptN = selectDeptMenuCodeModal.checkbox?.includes(menuCode)
      ? 'all'
      : Object.keys(selectDeptObj)[0] || '';
    const statusObj = currency?.statusObj[this.deptN]?.G0001?.statusObj || {};
    this.eventObj = { ...(currency?.eventObj || {}) };
    this.state = {
      alertLoading: true,
      alertObj: {},
      statusObj,
      activeStatus: {}, // 选中的状态
      reset: false,
      subComponents: {
        markersAttribute: {
          name: 'markersAttribute',
          data: [...Object.values(currency?.assetObj || {})],
          option: { code: 'assetNum', isFitView: true, showCode: {} },
          render: _renderMarkerContent,
          maskInfoRender: _renderMarkerInfo,
          pushAllAsset: this.pushAllAsset,
          dblclick: this.dblclick,
        },
        polymerization: {
          name: 'polymerization',
          option: { code: 'assetNum', isFitView: true, showCode: {} },
          render: _renderPolymerizationContent,
        },
      },
    };
    this._getDeptDatas = this.getDeptDatas.bind(this);
    this._getOverViewData = this.getOverViewData.bind(this);
  }

  componentDidMount() {
    emitter.on('onDeptDatas', this._getDeptDatas);
    emitter.on('overViewMapData', this._getOverViewData);
    this.timer = setTimeout(async () => {
      await this.getDeptDatas();
      // this.VisualMapRef?.current?.upDataPolymerization(this.state.subComponents.polymerization);
    });
  }

  componentWillUnmount() {
    clearTimeout(this.timer);
    emitter.off('onDeptDatas', this._getDeptDatas);
    emitter.off('overViewMapData', this._getOverViewData);
  }

  getOverViewData = (obj = {}) => {
    this.VisualMapRef?.current?.setCenter([obj?.lng || '0', obj?.lat || '0'], obj);
  };

  getDeptDatas = (isFit = false) => {
    if (!Object.keys(currency?.assetObj)?.length) return;
    const curStatusObj = currency?.statusObj[this.deptN]?.G0001?.statusObj || {};

    // if (!init) return; TODO JSON.stringify(this.state.statusObj) === JSON.stringify(curStatusObj) &&
    const { subComponents = {} } = this.state;
    this.setState({
      statusObj: curStatusObj,
    });
    if (isFit) {
      this.VisualMapRef?.current?.setFitView();
    }
    let newAssetObj = { ...(currency?.assetObj || {}) },
      markersAttribute = { ...(subComponents?.markersAttribute || {}), data: [] },
      polymerization = {
        ...JSON.parse(JSON.stringify(subComponents?.polymerization || {})),
        render: _renderPolymerizationContent,
      },
      activeControlList = Object.values(currency?.activeControlInfo || {});
    markersAttribute.option.showEvent = {};
    polymerization.option.showEvent = {};

    Object.values(newAssetObj)?.forEach((a) => {
      a.isShow = true;
      markersAttribute.data.push(a);
      if (
        !activeControlList?.filter((c) => c?.value === a?.thirdClass && c?.groupCode === 'device')
          ?.length
      ) {
        a.isShow = false;
      }
      markersAttribute.option.showCode =
        activeControlList?.filter(
          (c) => !c?.leftIcon && !c?.deptMenuTreeBodyList?.length && c?.groupCode === 'device',
        )[0] || {};
      activeControlList?.forEach((c) => {
        let isLimitRun = c?.value === 'limitRun';
        if (
          (!c?.leftIcon && !c?.deptMenuTreeBodyList?.length && c?.groupCode === 'event') ||
          isLimitRun
        ) {
          markersAttribute.option.showEvent[
            `${currency?.activeControlInfo[isLimitRun ? c?.key : c?.parentId]?.value}${
              !isLimitRun ? currency?.activeControlInfo[c?.key]?.value || '' : ''
            }`
          ] = {
            ...c,
          };
          polymerization.option.showEvent[
            `${currency?.activeControlInfo[isLimitRun ? c?.key : c?.parentId]?.value}${
              !isLimitRun ? currency?.activeControlInfo[c?.key]?.value || '' : ''
            }`
          ] = {
            ...c,
          };
        }
      });
    });
    if (
      Object.keys(this.eventObj)?.length !== Object.keys(currency?.eventObj)?.length ||
      Object.keys(polymerization?.option?.showEvent || {})?.length !==
        Object.keys(subComponents?.polymerization?.option?.showEvent || {})?.length
    ) {
      this.VisualMapRef?.current?.upDataPolymerization(polymerization);
      this.eventObj = { ...(currency?.eventObj || {}) };
    }
    if (activeControlList?.length !== this.activeControlList?.length) {
      this.VisualMapRef?.current?.upDataPolymerization(polymerization);
      this.activeControlList = [...(activeControlList || [])];
    }
    this.VisualMapRef?.current?.upDataMarkers(markersAttribute);
    this.setState({
      subComponents: {
        ...this.state.subComponents,
        markersAttribute,
        polymerization,
      },
      reset: false,
    });
  };

  AMapClick = () => {
    const isActive = Object.values(currency?.assetObj || {})?.filter((a) => a?.isActive !== 1),
      isShow = Object.values(currency?.assetObj || {})?.filter((a) => a?.isShow !== 1);
    if (isActive?.length || isShow?.length) {
      this.VisualMapRef?.current?.AMapClick();
      this.pushAllAsset(false);
      this.statusChange(this.state.activeStatus);
    }
  };

  dblclick = (obj = {}) => {
    const { menuCode = '' } = this.props;
    hocModal.show(
      {
        title: ' ',
        closeIcon: ImageRes.close,
        type: '',
        ...this.props,
        style: SecondPagesCodeStyleModal?.asset?.style || {},
        activeTab: { ...(sideCodeModal?.asset?.sssj || {}) },
        tabs: { ...(sideCodeModal?.asset || {}) },
        activeAsset: obj,
      },
      SecondPagesCodeStyleModal[menuCode]?.Com || null,
    );
  };

  reset = async () => {
    this.setState({
      reset: true,
    });
    await currency.setState({
      activeControlInfo: { ...(currency?.defaultActiveControlInfo || {}) },
    });
    await this.pushAllAsset();
    await this.getDeptDatas(true);
  };

  pushAllAsset = (curData = {}) => {
    let assetObj = { ...currency?.assetObj };
    currency.setActiveControlInfo({ key: 'status' }, true);
    if (!curData || currency?.activeAsset?.assetNum === curData?.assetNum) {
      // 点击地图所有设备恢复默认
      currency.setActiveAsset({});
      Object.keys(currency?.assetObj || {})?.forEach((a) => {
        assetObj[a].isActive = 1;
      });
    } else {
      currency.setActiveAsset(curData);
      Object.keys(currency?.assetObj || {})?.forEach((a) => {
        if (a === curData?.assetNum) assetObj[a].isActive = 2;
        else assetObj[a].isActive = 0;
      });
    }
    this.setState({
      activeStatus: {},
    });
    this.VisualMapRef?.current?.upDataPolymerization(
      this.state.subComponents?.polymerization || {},
    );
    this.VisualMapRef?.current?.upDataMarkers(this.state.subComponents?.markersAttribute || {});
  };

  statusChange = (obj = {}) => {
    if (!obj?.count) return;
    let assetObj = { ...currency?.assetObj },
      list = [];

    if (obj?.manageStatus === currency?.activeControlInfo?.manageStatus?.value) {
      currency.setActiveControlInfo({ key: 'status' }, true);
      Object.keys(assetObj)?.forEach((a) => {
        assetObj[a].isActive = 1;
        list.push([assetObj[a]?.longitude || '0', assetObj[a]?.latitude || '0']);
      });
    } else {
      currency.setActiveControlInfo({ key: 'status', value: obj?.manageStatus || '' });
      Object.keys(assetObj)?.forEach((a) => {
        if (assetObj[a]?.manageStatus !== obj?.manageStatus) {
          assetObj[a].isActive = 0;
        } else {
          list.push([assetObj[a]?.longitude || '0', assetObj[a]?.latitude || '0']);
          assetObj[a].isActive = 2;
        }
      });
    }
    currency.setActiveAsset();
    this.VisualMapRef?.current?.upDataMarkers(this.state.subComponents?.markersAttribute || {});
    this.VisualMapRef?.current?.setFitView(list);

    this.setState({
      activeStatus: obj?.manageStatus === this.state.activeStatus?.manageStatus ? {} : obj,
    });
  };

  render() {
    const { activeStatus = {}, statusObj = {}, reset } = this.state;
    return Object.keys(currency?.assetObj || {})?.length ? (
      <div className={styles.container}>
        {currency?.controlBoothData?.length ? (
          <ControlBooth AMapReset={this.getDeptDatas.bind(this)} reset={reset} />
        ) : null}
        <VisualMap
          subComponents={Object.values(this.state.subComponents)}
          viewMode={'2D'}
          isBasics={true}
          ref={this.VisualMapRef}
          AMapClick={this.AMapClick.bind(this)}
          AMapAttribute={{
            mapStyle: 'amap://styles/f88cc00192bb72c7bf925905311750b3',
            features: ['bg', 'road'],
            zooms: [11, 15],
            resizeEnable: true,
            showLabel: true,
            viewMode: '3D',
            maxPitch: 0,
            rotation: 0,
            pitchEnable: true,
            rotateEnable: false,
          }}
        />
        <StatusPanel
          statusObj={statusObj}
          statusChange={this.statusChange.bind(this)}
          activeStatus={activeStatus}
        />
      </div>
    ) : (
      <Empty icon={ImageRes.work_empty} description="暂无数据" />
    );
  }
}

export default AMapPage;

const StatusPanel = React.memo(
  ({ statusObj, activeStatus, statusChange }) => {
    return (
      <div className={styles.container_status}>
        {Object.keys(statusObj)?.map((s) => {
          const slide = statusObj[s] || {};
          return (
            <div
              className={`
                ${styles.container_status_slide}
                ${!slide?.count ? styles.container_status_noslide : ''}
                ${
                  slide?.manageStatus === activeStatus?.manageStatus
                    ? styles.container_status_activeslide
                    : ''
                }
              `}
              key={s}
              onClick={() => {
                statusChange(slide);
              }}
            >
              <span
                className={styles.css_status}
                style={{ background: REVEAL_DATA[slide?.manageStatus]?.color || '#ffffff' }}
              />
              <span>{slide?.description || ''}</span>
              <span className={styles.css_num}>{slide?.count || 0}</span>
            </div>
          );
        })}
      </div>
    );
  },
  (prevProps, nextProps) => {
    return _.isEqual(nextProps.statusObj, prevProps.statusObj);
  },
);
