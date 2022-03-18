import React from 'react';
import styles from './style.less';
import TRTabsBaseComponent from './TRTabsBaseComponent';
import { currency } from '@/pages/CentralizedControl/js/currency';
import { DEPT_CODE_ENUM } from '@/pages/CentralizedControl/helper';
import { getFanImgAndAssetPart } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';

class StationMonitor extends TRTabsBaseComponent {
  constructor(props) {
    super(props);
    this.state.spinLoading = true;
    this.state.assetData = {};
    this.state.activeParts = {};
  }

  componentDidMount() {
    this.init();
  }

  init = async () => {
    const assetNum = currency?.activeAsset?.assetNum || '';
    if (!assetNum) return;
    let res = await (currency?.activeAsset?.thirdClass === DEPT_CODE_ENUM.G0001
      ? getFanImgAndAssetPart(assetNum)
      : getFanImgAndAssetPart(assetNum));
    if (res?.statusCode === HttpCode.SUCCESS) {
      this.setState({
        spinLoading: false,
        assetData: res?.data || {},
      });
    } else {
      this.setState({
        spinLoading: false,
      });
    }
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

  renderG = () => {
    const { assetData = {}, activeParts = {} } = this.state;
    return (
      <div className={styles.staticonContainer_left_img}>
        <img src={assetData?.fanImgUrl || ''} className={styles.img} />
        {assetData?.partList?.map(p => {
          return (
            <div
              onClick={this.partsChange.bind(this, p)}
              className={styles.sli_s}
              key={p?.partCode}
              style={{
                top: p?.topDistance || 0,
                bottom: p?.bottomDistance || 0,
                left: p?.leftDistance || 0,
                right: p?.rightDistance || 0,
              }}
            >
              <span
                className={`${styles.sli_s_name} ${
                  activeParts?.partCode === p?.partCode ? styles.active_parts_g : ''
                }`}
              >
                {p?.partName || ''}
              </span>
              <span className={styles.sli_s_line} />
              <span className={styles.sli_s_c} />
            </div>
          );
        })}
      </div>
    );
  };

  renderS = () => {
    const { assetData = {}, activeParts = {} } = this.state;
    return (
      <div className={styles.staticonContainer_left_inner}>
        <div className={styles.sli_name}>升压站</div>
        <div className={styles.sli_opt}>
          {assetData?.partList?.map(p => {
            return (
              <div
                className={`${styles.sli_opt_s} ${
                  activeParts?.partCode === p?.partCode ? styles.active_parts_s : ''
                }`}
                onClick={this.partsChange.bind(this, p)}
                key={p?.partCode}
              >
                {p?.partName || ''}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  render() {
    const { spinLoading } = this.state;
    return (
      <div className={styles.staticonContainer}>
        {currency?.activeAsset ? (
          <div className={styles.staticonContainer_left}>
            {spinLoading ? (
              <SpinLoading />
            ) : (
              <>
                {currency?.activeAsset?.thirdClass === DEPT_CODE_ENUM.G0001 ? this.renderG() : null}
                {/* TOTO 曲线 */}
                {currency?.activeAsset?.thirdClass === DEPT_CODE_ENUM.SYZ01 ? this.renderS() : null}
              </>
            )}
          </div>
        ) : null}
        {this.renderTabs()}
      </div>
    );
  }
}

export default StationMonitor;
