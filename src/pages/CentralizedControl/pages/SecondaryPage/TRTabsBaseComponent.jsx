import React from 'react';
import styles from './style.less';
import Echarts from '@/pages/CentralizedControl/components/Echarts';
import { TRContextBase } from '@/pages/CentralizedControl/base/TRContextBase';
import { sideModularCodeModal, SIDE_CODE_ENUM } from '@/pages/CentralizedControl/pages/Side/helper';
import { currency } from '@/pages/CentralizedControl/js/currency';
import emitter from '#/utils/events';

class TabsBase extends React.Component {
  comRef = React.createRef();
  constructor(props) {
    super(props);
    this.state = {
      activeTab: props?.activeTab || {},
      tabs: props?.tabs || {},
      activeParts: {},
      showAsset: currency?.assetObj[props?.activeAsset?.assetNum] || {},
    };
    this._getStationVisualMapData = this.getStationVisualMapData.bind(this);
  }

  componentDidMount() {
    emitter.on('visualMapData', this._getStationVisualMapData);
  }

  componentWillUnmount() {
    emitter.off('visualMapData', this._getStationVisualMapData);
  }

  getStationVisualMapData = () => {
    const { activeAsset } = this.props;
    this.setState({
      showAsset: currency?.assetObj[activeAsset?.assetNum] || {},
    });
  };

  getPartsData = () => {
    this.comRef?.current?.setParts([], this.state.activeParts);
  };

  tabsHandleChange = (obj = {}) => {
    this.setState({
      activeTab: { ...obj },
    });
  };

  partsChange = (obj = {}) => {
    const { activeParts = {} } = this.state;
    const isT = obj?.partCode === activeParts?.partCode;
    this.setState(
      {
        activeParts: isT ? {} : obj,
      },
      () => {
        this.getPartsData();
      },
    );
  };

  renderTabs = () => {
    const { tabs = {}, activeTab = {}, activeParts = {}, activeChildAsset = {} } = this.state;
    const { activeAsset = {} } = this.props;
    const ChildCom = activeTab?.Com || null;

    return (
      <div className={styles.tabsContainer} style={this.props?.style || {}}>
        <div className={styles.tabsContainer_parts}>
          {activeParts?.partCode ? (
            <>
              <span
                className={styles.tabsContainer_parts_parentName}
                onClick={this.partsChange.bind(this)}
              >
                {activeTab?.title || ''}/
              </span>
              <span className={styles.tabsContainer_parts_name}>{activeParts?.partName || ''}</span>
            </>
          ) : null}
        </div>

        <div className={styles.tabsContainer_tabs}>
          {Object.keys(tabs || {}).map((t) => {
            const slide = tabs[t] || {};
            return (
              <div
                className={`${styles.tabsContainer_tabs_slide} ${
                  activeTab?.key === t ? styles.tabsContainer_tabs_activedslide : ''
                }`}
                key={t}
                onClick={this.tabsHandleChange.bind(this, slide)}
              >
                {slide?.title || ''}
              </div>
            );
          })}
        </div>
        <div
          className={`${styles.tabsContainer_inner} ${
            activeTab?.key === 'glqx' ? styles.tabsContainer_glinner : ''
          }`}
        >
          {ChildCom ? (
            <ChildCom
              apiParams={{
                modularCode:
                  activeTab?.key === SIDE_CODE_ENUM.ENUM_SIDE_ZCXX
                    ? `${
                        activeParts?.partCode
                          ? ''
                          : activeChildAsset?.thirdclass || activeAsset?.thirdClass || ''
                      }${sideModularCodeModal.er[activeTab?.key] || ''}`
                    : sideModularCodeModal.er[activeTab?.key] || '',
              }}
              activeParts={activeParts}
              activeTab={activeTab}
              activeChildAsset={activeChildAsset}
              menuCode={this.props?.menuCode || ''}
              selectDept={this.props?.selectDeptObj || {}}
              style={{
                position: 'absolute',
                width: '64%',
                height: '70%',
              }}
              ref={this.comRef}
            />
          ) : null}
          {activeAsset?.thirdClass === 'G0001' &&
          activeAsset?.assetNum &&
          activeTab?.key === SIDE_CODE_ENUM.ENUM_SIDE_SSSJ &&
          !activeParts?.partCode ? (
            <div className={styles.tabsContainer_inner_line}>
              {TRContextBase(Echarts, {
                ...this.props,
                apiParams: { modularCode: 'assetLoadCurve' },
              })}
            </div>
          ) : null}
        </div>
      </div>
    );
  };

  render() {
    return null;
  }
}
export default TabsBase;
