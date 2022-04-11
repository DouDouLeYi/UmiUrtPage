import React from 'react';
import styles from './style.less';
import TRTabsBaseComponent from './TRTabsBaseComponent';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import { getPVDeviceList } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import { Empty } from 'antd';
import { ImageRes } from '@/assets/img/control';
import { REVEAL_DATA } from '@/pages/CentralizedControl/helper';

class CenterMonitor extends TRTabsBaseComponent {
  constructor(props) {
    super(props);
    this.state.spinLoading = true;
    this.state.errMessage = '';
    this.state.breadcrumb = {
      assetName: this.state.showAsset?.assetName || '',
    };
    this.state.assetChildObj = {};
    this.state.assetChildList = [];
  }

  componentDidMount() {
    this.onInit();
  }

  onInit = async () => {
    const { showAsset = {} } = this.state;
    const params = {
      assetNum: showAsset?.assetNum || '',
      menuCode: this.props?.menuCode || '',
      thirdClass: showAsset?.thirdClass || '',
      deptNum: showAsset?.deptNum || '',
    };
    let res = await getPVDeviceList(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let obj = {};
      res?.parentMessage?.forEach((p) => {
        obj[p?.assetNum] = { ...p };
      });
      this.setState({
        spinLoading: false,
        assetChildObj: obj,
        assetChildList: res?.parentMessage || [],
      });
    } else {
      this.setState({
        spinLoading: false,
        errMessage: res?.message || '请求数据失败',
      });
    }
  };

  renderAssetChildCom = () => {
    const { spinLoading, errMessage = '', assetChildObj = {}, assetChildList = [] } = this.state;
    if (spinLoading)
      return (
        <div className={styles.centerContainer_empty}>
          <SpinLoading />
        </div>
      );
    if (errMessage?.length)
      return (
        <div className={styles.centerContainer_empty}>
          <Empty
            imageStyle={{ height: '80px' }}
            image={ImageRes.work_empty}
            description="暂无数据"
          />
        </div>
      );
    return (
      <div className={styles.centerContainer_bottom_left}>
        {assetChildList?.map((a) => {
          let slide = assetChildObj[a?.assetNum] || {};
          return (
            <div key={a?.assetNum} className={styles.cbl_slide}>
              {slide?.assetNum}
            </div>
          );
        })}
      </div>
    );
  };

  render() {
    const { showAsset = {}, breadcrumb = {} } = this.state;
    return (
      <div
        className={`${styles.centerContainer} ${
          showAsset?.assetNum ? styles.centerContainernoPad : ''
        }`}
      >
        {showAsset?.assetNum ? (
          <div className={styles.centerContainer_top}>
            <div className={styles.centerContainer_top_name}>
              <span className={styles.ctn_defname}>
                {showAsset?.deptName || ''}#{showAsset?.assetName || ''}
              </span>
              {Object.keys(breadcrumb || {})?.map((b) => {
                return (
                  <div key={b} className={styles.ctn_actname}>
                    {breadcrumb[b] ? '/' : ''}
                    {breadcrumb[b] || ''}
                  </div>
                );
              })}
            </div>
            <div className={styles.centerContainer_top_status}>
              <span
                style={{
                  background: REVEAL_DATA[showAsset?.status]?.color || REVEAL_DATA.run.color,
                }}
              />
              {showAsset?.statusDesc || ''}
            </div>
          </div>
        ) : null}
        <div className={styles.centerContainer_bottom}>
          {showAsset?.assetNum ? this.renderAssetChildCom() : null}
          {this.renderTabs()}
        </div>
      </div>
    );
  }
}

export default CenterMonitor;
