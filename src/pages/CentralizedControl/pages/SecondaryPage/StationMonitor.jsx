import React from 'react';
import styles from './style.less';
import TRTabsBaseComponent from './TRTabsBaseComponent';
import { DEPT_CODE_ENUM, REVEAL_DATA } from '@/pages/CentralizedControl/helper';
import { getFanImgAndAssetPart } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';

class StationMonitor extends TRTabsBaseComponent {
  constructor(props) {
    super(props);
    this.state.spinLoading = true;
    this.state.assetData = {};
  }

  componentDidMount() {
    this.init();
  }

  init = async () => {
    const { activeAsset } = this.props;
    const assetNum = activeAsset?.assetNum || '',
      thirdClass = activeAsset?.thirdClass || '';
    if (!assetNum) return;
    let res = await (thirdClass === DEPT_CODE_ENUM.G0001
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

  renderG = () => {
    const { assetData = {}, activeParts = {} } = this.state;
    return (
      <div className={styles.staticonContainer_left_img}>
        <img src={assetData?.fanImgUrl || ''} className={styles.img} />
        {assetData?.partList?.map((p) => {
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
                flexDirection: p?.reversal === 'true' ? 'column-reverse' : 'column',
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
          {assetData?.partList?.map((p) => {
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
    const { spinLoading, showAsset = {} } = this.state;
    return (
      <div
        className={`${styles.staticonContainer} ${
          showAsset?.assetNum ? styles.staticonContainernoPad : ''
        }`}
      >
        {showAsset?.assetNum ? (
          <div className={styles.staticonContainer_header}>
            <div className={styles.staticonContainer_header_name}>{showAsset?.assetName || ''}</div>
            <div className={styles.staticonContainer_header_status}>
              <span
                className={styles.shs_c}
                style={{
                  background: REVEAL_DATA[showAsset?.status]?.color || REVEAL_DATA.run.color,
                }}
              />
              {showAsset?.statusDesc || ''}
            </div>
          </div>
        ) : null}
        <div className={styles.staticonContainer_content}>
          {showAsset?.assetNum ? (
            <div className={styles.staticonContainer_left}>
              {spinLoading ? (
                <SpinLoading />
              ) : (
                <>
                  {showAsset?.thirdClass === DEPT_CODE_ENUM.G0001 ? this.renderG() : null}
                  {showAsset?.thirdClass === DEPT_CODE_ENUM.SYZ01 ? this.renderS() : null}
                </>
              )}
            </div>
          ) : null}
          {this.renderTabs()}
        </div>
      </div>
    );
  }
}

export default StationMonitor;
