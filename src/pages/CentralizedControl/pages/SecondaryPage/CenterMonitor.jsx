import React from 'react';
import styles from './style.less';
import TRTabsBaseComponent from './TRTabsBaseComponent';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import { getPVDeviceList } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import { Empty } from 'antd';
import { ImageRes } from '@/assets/img/control';
import { REVEAL_DATA } from '@/pages/CentralizedControl/helper';
import { clearMqtt, clientMqtt } from '@/pages/helper';
import { mqttCentre } from '#/utils/mqttCentre';
import _ from 'lodash';

class CenterMonitor extends TRTabsBaseComponent {
  MQTTList = [];
  prefix = '';
  constructor(props) {
    super(props);
    this.state.spinLoading = true;
    this.state.errMessage = '';
    this.state.breadcrumb = {};
    this.state.assetChildObj = {};
    this.state.assetChildList = [];
    this.state.activeChildAsset = {};
  }

  async componentDidMount() {
    await this.onInit();
    this.monitorMqttChange();
    mqttCentre.subscribeReconnect(`${this.prefix}Reconnect`, async () => {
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
          assetChildObj: obj,
          assetChildList: Object.values(obj || {}),
        });
      }
    });
  }

  componentWillUnmount() {
    clearMqtt({ list: this.MQTTList, prefix: this.prefix });
  }

  monitorMqttChange = () => {
    const { menuCode = '' } = this.props;
    const { showAsset = {} } = this.state;
    this.MQTTList.push({
      key: `matrixTwoPageChildAsset${showAsset?.deptNum || ''}`,
      side: 'web',
      value: '/#',
      mqttType: 'common',
      menuCode,
      deptNum: showAsset?.deptNum || '',
    });

    clientMqtt({
      list: this.MQTTList,
      callBack: this.clientMessage.bind(this),
      prefix: this.prefix,
    });
  };

  clientMessage = (res, key, topic = '') => {
    const { assetChildObj = {} } = this.state;
    let _assetChildObj = { ...assetChildObj };
    switch (topic) {
      case 'assetMessage': // 告警信息
        res?.forEach((r) => {
          if (_assetChildObj[r?.assetNum]) _assetChildObj[r?.assetNum][r?.label] = r?.value || '0';
        });
        break;
    }
    this.setState({
      assetChildObj: _assetChildObj,
    });
  };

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
    const { breadcrumb = {}, activeChildAsset = {}, showAsset = {} } = this.state;
    let _breadcrumb = { ...breadcrumb },
      isZc = obj?.thirdclass !== 'E02L1',
      isExist = obj?.assetNum === activeChildAsset?.assetNum;
    if (isExist) delete _breadcrumb[obj?.thirdclass];
    else _breadcrumb[obj?.thirdclass] = obj?.assetName || '';
    this.setState(
      {
        activeChildAsset: isExist ? {} : { ...obj },
        breadcrumb: _breadcrumb,
        spinLoading: isZc,
      },
      () => {
        if (isZc) {
          this.onInit();
        }
        this.comRef?.current?.setActiveAsset &&
          this.comRef?.current?.setActiveAsset(isExist ? showAsset : obj);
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
      showAsset = {},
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
        <div className={styles.cbl_top}>
          <span>{showAsset?.assetName || ''}</span>
          {this.renderBreadcrumb()}
        </div>
        <div className={styles.cbl_list}>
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
                  borderColor: REVEAL_DATA[slide?.manageStatus]?.color,
                }}
                onClick={this.childAssetChange.bind(this, slide)}
              >
                {_.chunk(slide?.listInfo, 2)?.map((cl, clInd) => {
                  return (
                    <div className={styles.cbl_slide_chunk} key={clInd}>
                      {cl?.map((l) => {
                        if (l?.label === 'statusDesc')
                          return (
                            <div
                              className={styles.cbl_slide_status}
                              key={l?.label}
                              style={{
                                background: `${REVEAL_DATA[slide?.manageStatus]?.color}40`,
                                color: REVEAL_DATA[slide?.manageStatus]?.color,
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
                            <div className={styles.cst_name}>
                              {l?.name || ''}({l?.unitName || ''})
                            </div>
                            <div className={styles.cst_val}>{slide[l?.label] || '- -'}</div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  renderBreadcrumb = () => {
    const { breadcrumb = {} } = this.state;
    return Object.keys(breadcrumb || {})?.map((b) => {
      return (
        <span key={b} className={styles.ctn_actname}>
          {breadcrumb[b] ? '/' : ''}
          {breadcrumb[b] || ''}
        </span>
      );
    });
  };

  render() {
    const { showAsset = {}, assetChildObj = {} } = this.state,
      isZc =
        (showAsset?.assetNum && showAsset?.thirdClass !== 'E02L1') ||
        Object.keys(assetChildObj)?.length;
    return (
      <div className={`${styles.centerContainer} ${isZc ? styles.centerContainernoPad : ''}`}>
        {showAsset?.assetNum ? (
          <div className={styles.centerContainer_top}>
            <div className={styles.centerContainer_top_name}>
              <span className={styles.ctn_defname}>
                {showAsset?.deptName || ''}#{showAsset?.assetName || ''}
              </span>
              {this.renderBreadcrumb()}
            </div>
            <div className={styles.centerContainer_top_status}>
              <span
                style={{
                  background: REVEAL_DATA[showAsset?.manageStatus]?.color || REVEAL_DATA.run.color,
                }}
              />
              {showAsset?.statusDesc || ''}
            </div>
          </div>
        ) : null}
        <div className={styles.centerContainer_bottom}>
          {isZc ? this.renderAssetChildCom() : null}
          {this.renderTabs()}
        </div>
      </div>
    );
  }
}

export default CenterMonitor;
