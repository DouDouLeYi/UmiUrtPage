import React from 'react';
import styles from './style.less';
import { connect } from 'dva';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { EQUIPMENT_STATUS_INFO } from '@/pages/helper';
import _ from 'lodash';

class Photovoltaic extends React.Component {
  size = 10;
  constructor(props) {
    super(props);
    const partsData =
      Object.values(
        Array.isArray(props.showPageDeptObj?.deptNum)
          ? currency.statusObj?.all
          : currency.statusObj[props.showPageDeptObj?.deptNum],
      )?.sort((a, b) => a?.sort - b?.sort) || [];
    this.state = {
      activeParts: { code: partsData[0]?.assetType || '', statusObj: {} },
      partsData,
      currentPage: 1,
    };
  }

  async componentDidMount() {
    await this.onInit();
  }

  componentWillUnmount() {}

  onInit = () => {};

  choiceParts = (obj = {}) => {
    const { choice, menuCode = '', selectDeptObj = {} } = this.props;
    const { activeParts = {}, currentPage = 1 } = this.state;
    if (!choice || obj?.assetType === activeParts?.code) return;
    currency?.getDeptList({
      deptNumList: Object.keys(selectDeptObj),
      thirdClassList: [obj?.assetType],
      menuCode,
      size: this.size,
      currentPage,
      modularCode: 'assetMatrix',
    });
    this.setState({
      activeParts: { code: obj?.assetType || '', statusObj: {} },
    });
  };

  statusChoice = (partsObj = {}, statusObj = {}) => {
    const { choice, menuCode = '', selectDeptObj = {} } = this.props;
    const { activeParts = {}, currentPage = 1 } = this.state;
    if (!choice) return;
    const obj =
      partsObj?.assetType === activeParts?.code ? { ...this.state.activeParts?.statusObj } : {};
    if (obj[statusObj?.status]) delete obj[statusObj?.status];
    else obj[statusObj?.status] = statusObj?.status || '';
    currency?.getDeptList({
      stateList: [...Object.keys(obj || {})],
      deptNumList: Object.keys(selectDeptObj),
      thirdClassList: [partsObj?.assetType],
      menuCode,
      size: this.size,
      currentPage,
      modularCode: 'assetMatrix',
    });
    this.setState({
      activeParts: { code: partsObj?.assetType || '', statusObj: { ...obj } },
    });
  };

  renderStatus = () => {
    const { pagesType = '', choice } = this.props;
    const { activeParts = {}, partsData = [] } = this.state;
    return (
      <div
        className={`${styles.photovoltaic_status} ${
          pagesType === 'energyScreen' ? styles.photovoltaic_status_linebox : ''
        }`}
      >
        {_.map(partsData || [], d => {
          return (
            <div className={styles.photovoltaic_status_slide} key={d?.assetType}>
              <div className={styles.pss_parts}>
                <div
                  className={`
                  ${styles.pss_parts_name}
                  ${activeParts?.code === d?.assetType ? styles.pss_parts_nameActived : ''}
                  ${!choice ? styles.pss_parts_noActived : ''}
                `}
                  onClick={this.choiceParts.bind(this, d)}
                >
                  {d?.assetTypeDesc || ''}
                </div>
                <div className={styles.pss_parts_num}>({d?.count || 0})</div>
              </div>
              <div className={styles.pss_status}>
                {_.map(Object.keys({ ...(d?.stateObj || {}) }) || [], s => {
                  const slide = d?.stateObj[s],
                    _enums = EQUIPMENT_STATUS_INFO[slide?.status];
                  return (
                    <div
                      className={`
                      ${styles.pss_status_slide}
                      ${!choice ? styles.pss_status_noActived : ''}
                    `}
                      key={s}
                      style={{
                        background:
                          activeParts?.code === d?.assetType && activeParts?.statusObj[s]
                            ? `${_enums?.statusColor}50` || ''
                            : '',
                      }}
                      onClick={this.statusChoice.bind(this, d, slide)}
                    >
                      <i
                        className={styles.pss_circular}
                        style={{
                          background: _enums?.statusColor || '',
                        }}
                      />
                      <span>
                        {slide?.description || ''} {slide?.count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  render() {
    const {} = this.state;
    return <div className={styles.photovoltaic}>{this.renderStatus()}</div>;
  }
}

export default connect(({ centralizedControl }) => ({
  selectDeptObj: centralizedControl?.selectDeptObj || {},
}))(Photovoltaic);
