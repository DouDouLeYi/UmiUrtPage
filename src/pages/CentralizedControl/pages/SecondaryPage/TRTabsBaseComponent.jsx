import React from 'react';
import styles from './style.less';
import { sideModularCodeModal, SIDE_CODE_ENUM } from '@/pages/CentralizedControl/pages/Side/helper';
import { currency } from '@/pages/CentralizedControl/js/currency';

class TabsBase extends React.Component {
  comRef = React.createRef();
  constructor(props) {
    super(props);
    this.state = {
      activeTab: props?.activeTab || {},
      tabs: props?.tabs || {},
    };
  }

  getPartsData = () => {
    const obj = { ...(this.state.activeParts || {}) };
    const assetNum = currency?.activeAsset?.assetNum || '';
    this.comRef?.current?.init([assetNum], [], {
      modularCode: `${obj?.partCode ||
        currency?.activeAsset?.thirdClass ||
        ''}${sideModularCodeModal.er[this.state.activeTab?.key] || ''}`,
    });
  };

  tabsHandleChange = (obj = {}) => {
    this.setState({
      activeTab: { ...obj },
    });
  };

  renderTabs = () => {
    const { tabs = {}, activeTab = {}, activeParts = {} } = this.state;
    const ChildCom = activeTab?.Com || null;

    return (
      <div className={styles.tabsContainer} style={this.props?.style || {}}>
        <div className={styles.tabsContainer_tabs}>
          {Object.keys(tabs || {}).map(t => {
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
        <div className={styles.tabsContainer_inner}>
          {ChildCom ? (
            <ChildCom
              apiParams={{
                modularCode:
                  activeTab?.key === SIDE_CODE_ENUM.ENUM_SIDE_ZCXX
                    ? `${activeParts?.partCode ||
                        currency?.activeAsset?.thirdClass ||
                        ''}${sideModularCodeModal.er[activeTab?.key] || ''}`
                    : sideModularCodeModal.er[activeTab?.key] || '',
              }}
              ref={this.comRef}
            />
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
