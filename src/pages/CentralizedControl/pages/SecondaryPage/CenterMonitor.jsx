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
    this.state.breadcrumb = {};
    this.state.assetChildObj = {};
    this.state.assetChildList = [];
    this.state.activeChildAsset = {};
  }

  componentDidMount() {
    this.onInit();
  }

  onInit = async () => {
    const { showAsset = {}, activeChildAsset = {} } = this.state;
    const params = {
      assetNum: activeChildAsset?.assetNum || showAsset?.assetNum || '',
      menuCode: this.props?.menuCode || '',
      thirdClass: activeChildAsset?.thridClass || showAsset?.thirdClass || '',
      deptNum: activeChildAsset?.deptNum || showAsset?.deptNum || '',
    };
    let res = await getPVDeviceList(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let obj = {};
      res?.dataList?.forEach((p) => {
        p?.data?.forEach((d) => {
          obj[d?.deviceData?.assetNum] = { ...d, ...(d?.deviceData || {}) };
        });
      });
      this.setState({
        spinLoading: false,
        assetChildObj: obj,
        assetChildList: Object.values(obj || {}),
      });
    } else {
      this.setState({
        spinLoading: false,
        errMessage: res?.message || '请求数据失败',
      });
    }
  };

  childAssetChange = (obj = {}) => {
    const { breadcrumb = {}, activeChildAsset = {} } = this.state;
    let _breadcrumb = { ...breadcrumb };
    _breadcrumb[obj?.assetNum] = obj?.assetName || '';
    this.setState(
      {
        activeChildAsset: obj?.assetNum === activeChildAsset?.assetNum ? {} : { ...obj },
        breadcrumb: _breadcrumb,
        spinLoading: true,
      },
      () => {
        this.onInit();
        this.comRef?.current?.getDeptMqttData && this.comRef?.current?.setActiveAsset(obj);
      },
    );
  };

  renderAssetChildCom = () => {
    const {
      spinLoading,
      errMessage = '',
      assetChildObj = {},
      assetChildList = [],
      activeChildAsset = {},
    } = this.state;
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
            <div
              key={a?.assetNum}
              className={`${styles.cbl_slide} ${
                activeChildAsset?.assetNum && activeChildAsset?.assetNum !== a?.assetNum
                  ? styles.cbl_opcslide
                  : ''
              }`}
              style={{
                borderColor: REVEAL_DATA[slide?.status]?.tColor,
              }}
              onClick={this.childAssetChange.bind(this, slide)}
            >
              {slide?.listInfo?.map((l) => {
                if (l?.label === 'statusDesc')
                  return (
                    <div
                      className={styles.cbl_slide_status}
                      key={l?.label}
                      style={{
                        background: `${REVEAL_DATA[slide?.status]?.tColor}40`,
                        color: REVEAL_DATA[slide?.status]?.tColor,
                      }}
                    >
                      {slide?.statusDesc || ''}
                    </div>
                  );
                if (l?.label === 'assetName')
                  return (
                    <div key={l?.label} className={styles.cbl_slide_name}>
                      {slide?.assetName || ''}
                    </div>
                  );
                return (
                  <div key={l?.label} className={styles.cbl_slide_text}>
                    {slide[l?.label] || l}
                  </div>
                );
              })}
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
