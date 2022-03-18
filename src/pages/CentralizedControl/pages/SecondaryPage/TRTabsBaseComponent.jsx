import React from 'react';
import styles from './style.less';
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

  getPartsData = (obj = {}) => {
    const assetNum = currency?.activeAsset?.assetNum || '';
    this.comRef?.current?.init([assetNum], [], {
      modularCode: `${obj?.partCode || ''}${this.props?.apiParams[this.state.activeTab?.key] ||
        ''}`,
    });
  };

  tabsHandleChange = (obj = {}) => {
    this.setState({
      activeTab: { ...obj },
    });
  };

  renderTabs = () => {
    const { tabs = {}, activeTab = {} } = this.state;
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
                  activeTab?.key === 'zcxx'
                    ? `${currency?.activeAsset?.thirdClass || ''}${this.props?.apiParams[
                        activeTab?.key
                      ] || ''}`
                    : this.props?.apiParams[activeTab?.key] || '',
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
