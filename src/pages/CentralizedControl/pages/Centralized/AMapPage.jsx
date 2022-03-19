import React from 'react';
import styles from './style.less';
import VisualMap from '#/components/VisualMap';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { REVEAL_DATA, SecondPagesCodeStyleModal } from '@/pages/CentralizedControl/helper';
import { _renderMarkerContent, _renderMarkerInfo } from '@/pages/CentralizedControl/js/amap';
import ControlBooth from '@/pages/CentralizedControl/pages/ControlBooth';
import emitter from '#/utils/events';
import hocModal from '@/components/ModalHoc';
import { ImageRes } from '@/assets/img/control';
import { sideCodeModal } from '@/pages/CentralizedControl/pages/Side/helper';

class AMapPage extends React.Component {
  VisualMapRef = React.createRef();
  constructor(props) {
    super(props);
    this.state = {
      alertLoading: true,
      alertObj: {},
      activeStatus: {}, // 选中的状态
      subComponents: {
        markersAttribute: {
          name: 'markersAttribute',
          data: [...Object.values(currency?.assetObj || {})],
          option: { code: 'assetNum', isFitView: true },
          render: _renderMarkerContent,
          maskInfoRender: _renderMarkerInfo,
          pushAllAsset: this.pushAllAsset,
          dblclick: this.dblclick,
        },
      },
    };
  }

  componentDidMount() {
    emitter.on('onDeptDatas', this.getDeptDatas.bind(this));
  }

  componentWillUnmount() {
    emitter.off('onDeptDatas', this.getDeptDatas.bind(this));
  }

  getDeptDatas = () => {
    // console.log(currency, 1)
  };

  AMapClick = () => {
    this.VisualMapRef?.current?.AMapClick();
    if (!this.state.subComponents.markersAttribute.option.activeAsset) {
      this.statusChange(this.state.activeStatus);
      return;
    }
    this.pushAllAsset(false);
  };

  dblclick = () => {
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
      },
      SecondPagesCodeStyleModal[menuCode]?.Com || null,
    );
  };

  pushAllAsset = (curData = {}) => {
    const { subComponents } = this.state;
    currency.setActiveAsset(curData);
    this.statusChange(this.state.activeStatus);
    let _subComponents = { ...(subComponents || {}) },
      activeAsset = { ...(_subComponents?.markersAttribute?.option?.activeAsset || {}) };

    if (!curData) {
      // 点击地图所有设备恢复默认
      delete _subComponents.markersAttribute.option.activeAsset;
    } else {
      _subComponents.markersAttribute.option.activeAsset = {
        [curData?.assetNum]: { ...(curData || {}) },
      };
      if (activeAsset[curData?.assetNum] && Object.keys(activeAsset)?.length === 1) {
        delete _subComponents?.markersAttribute?.option?.activeAsset;
      }
    }
    this.VisualMapRef?.current?.upDataMarkers(_subComponents?.markersAttribute || {});
    this.setState({
      subComponents: _subComponents,
    });
  };

  statusChange = (obj = {}) => {
    if (!obj?.count) return;
    // TODO 点击和地图交互
    this.setState({
      activeStatus: obj?.status === this.state.activeStatus?.status ? {} : obj,
    });
  };

  render() {
    const { showPageDeptObj = {} } = this.props;
    const { activeStatus = {} } = this.state;
    let deptN = '';
    if (Array.isArray(showPageDeptObj?.deptNum)) deptN = 'all';
    else deptN = showPageDeptObj?.deptNum || '';
    const statusObj = currency?.statusObj[deptN]?.G0001?.stateObj || {};
    return (
      <div className={styles.container}>
        <ControlBooth />
        <VisualMap
          subComponents={Object.values(this.state.subComponents)}
          viewMode={'2D'}
          isBasics={true}
          ref={this.VisualMapRef}
          AMapClick={this.AMapClick.bind(this)}
          AMapAttribute={{
            mapStyle: 'amap://styles/f88cc00192bb72c7bf925905311750b3',
            features: ['bg', 'road'],
          }}
        />
        <div className={styles.container_status}>
          {Object.keys(statusObj)?.map(s => {
            const slide = statusObj[s] || {};
            return (
              <div
                className={`
                ${styles.container_status_slide}
                ${!slide?.count ? styles.container_status_noslide : ''}
                ${slide?.status === activeStatus?.status ? styles.container_status_activeslide : ''}
              `}
                key={s}
                onClick={this.statusChange.bind(this, slide)}
              >
                <span
                  className={styles.css_status}
                  style={{ background: REVEAL_DATA[slide?.status]?.color || '#ffffff' }}
                />
                <span>{slide?.description || ''}</span>
                <span className={styles.css_num}>{slide?.count || 0}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
}

export default AMapPage;
