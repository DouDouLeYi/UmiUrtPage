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
import { _renderMarkerContent, _renderMarkerInfo } from '@/pages/CentralizedControl/js/amap';
import ControlBooth from '@/pages/CentralizedControl/pages/MicroPage/ControlBooth';
import emitter from '#/utils/events';
import hocModal from '@/components/ModalHoc';
import { ImageRes } from '@/assets/img/control';
import { sideCodeModal } from '@/pages/CentralizedControl/pages/Side/helper';

class AMapPage extends React.Component {
  VisualMapRef = React.createRef();
  deptN = '';
  constructor(props) {
    super(props);
    const { selectDeptObj = {}, menuCode = '' } = this.props;
    this.deptN = selectDeptMenuCodeModal.checkbox?.includes(menuCode)
      ? 'all'
      : Object.keys(selectDeptObj)[0] || '';
    const statusObj = currency?.statusObj[this.deptN]?.G0001?.statusObj || {};
    this.state = {
      alertLoading: true,
      alertObj: {},
      statusObj,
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
    this.setState({
      statusObj: currency?.statusObj[this.deptN]?.G0001?.statusObj || {},
    });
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
    const { activeStatus = {}, statusObj = {} } = this.state;
    return Object.keys(currency?.assetObj || {})?.length ? (
      <div className={styles.container}>
        {currency?.controlBoothData?.length ? <ControlBooth /> : null}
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
    ) : (
      <Empty icon={ImageRes.work_empty} description="暂无数据" />
    );
  }
}

export default AMapPage;
