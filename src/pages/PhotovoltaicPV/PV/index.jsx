import React from 'react';
import _ from 'lodash';
import styles from './index.less';
import MatrixView from '@/components/MatrixView';
import Empty from '#/components/Empty/index';
import { connect } from 'dva';
import { Spin, Message } from 'antd';
import { HttpCode } from '#/utils/contacts';
import { ImageRes } from '@/assets/img/control/index';
import { mqttCentre } from '#/utils/mqttCentre';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { iconUrl, setPartsNum, clientMqtt, clearMqtt } from '@/pages/helper';
import { setParts } from '@/pages/helper';
import { MQTT_ENUM, getDecimals } from '@/pages/PhotovoltaicPV/helper';
import { getDeptPartData, getDeptSiteData } from '@/services/monitoring';
import { getDeptNum } from '@/services/pvControl';
import EquipmentSecondLevel from '@/pages/PhotovoltaicPV/components/EquipmentSecondLevel';
import FanDetail from '@/pages/Centralized/AirForce/components/FanDetail';

const pageSize = 10,
  MyIcon = createFromIconfontCN({ scriptUrl: iconUrl });

@connect(
  ({ PhotovoltaicTVMqtt, PhotovoltaicTV }) => ({
    deptNum: PhotovoltaicTV?.deptNum || '',
    total: PhotovoltaicTV?.deptList?.length - 1,
    deptList: PhotovoltaicTV?.deptList || [],
    partData: PhotovoltaicTV?.partData || {},
    siteData: PhotovoltaicTVMqtt?.siteData || {},
  }),
  null,
  null,
  { forwardRef: true },
)
class PV extends React.Component {
  draughtRef = React.createRef();
  page = 1;
  prefix = 'main';
  MQTT_LIST = [
    MQTT_ENUM.ENUM_MAIN_DEPT_MESSAGE,
    MQTT_ENUM.ENUM_MAIN_STATUS_COUNT,
    MQTT_ENUM.ENUM_MAIN_DEPT_NUM,
  ];
  isMonitorMQTT = false;
  MQTTDataObj = {};
  MQTTRunning = false;
  MQTTTime = null;
  MQTTDeptMessageKey = '';
  MQTTStatusCountKey = '';
  MQTTDeptSumKey = '';
  constructor(props) {
    super(props);
    this.state = {
      siteRes: {},
      partRes: {},
      deptSum: {},
      spinLoading: true,
      siteLoading: false,
      error: false,
      message: '',
      filterObj: {},
      isFullScreen: false,
      isShowFullScreen: false,
    };
  }

  async componentDidMount() {
    await this._onInit();
  }

  componentWillUnmount() {
    clearMqtt({ list: this.MQTT_LIST, prefix: this.prefix });
    mqttCentre.unsubscribeReconnect(
      `${this.prefix}${MQTT_ENUM.ENUM_MAIN_HEADER_ALERT.key}Reconnect`,
    );
    this.page = 1;
  }

  setFullScreen = (bool = false) => {
    this.setState({
      isFullScreen: bool,
    });
  };

  setShowFullScreenIcon = (bool = false) => {
    this.setState({
      isShowFullScreen: bool,
    });
  };

  _upData = () => {
    this.page = 1;
  };

  _onInit = async () => {
    this.props?.setOptionChoice(false);
    this.setState({
      spinLoading: true,
    });
    await this.getPartRes();
    await this.monitorMqtt();
    mqttCentre.subscribeReconnect(
      `${this.prefix}${MQTT_ENUM.ENUM_MAIN_HEADER_ALERT.key}Reconnect`,
      async () => {
        this.isMonitorMQTT = false;
        const params = {
          deptNums: this.props?.checkDeptList || [],
        };
        let res = await getDeptPartData('/pv-control/dept/list/dept/asset/type/status', params);
        let data = await setPartsNum(res?.data || {});
        const { deptNum } = this.props;
        if (res?.statusCode === HttpCode?.SUCCESS) {
          this.isMonitorMQTT = true;
          this.props.dispatch({
            type: 'PhotovoltaicTV/onChangeData',
            payload: {
              partData: data || {},
            },
          });
          this.setState({
            partRes: data[deptNum] || {},
          });
        }
      },
    );
  };

  monitorMqtt = () => {
    clientMqtt({
      list: this.MQTT_LIST,
      callBack: this._clientMessage.bind(this),
      prefix: this.prefix,
    });
  };

  _clientMessage = (res, key = '') => {
    if (!this.isMonitorMQTT) return;
    const obj = {
      res,
      key,
      prefix: this.prefix,
    };
    this.mqttMessage(obj);
  };

  mqttMessage = (obj = {}) => {
    const { prefix = '', key = '', res = [] } = obj;
    this.MQTTDeptMessageKey = `${prefix}${MQTT_ENUM.ENUM_MAIN_DEPT_MESSAGE.key}`;
    this.MQTTStatusCountKey = `${prefix}${MQTT_ENUM.ENUM_MAIN_STATUS_COUNT.key}`;
    this.MQTTDeptSumKey = `${prefix}${MQTT_ENUM.ENUM_MAIN_DEPT_NUM.key}`;
    this.MQTTDataObj[key] = { ...(this.MQTTDataObj[key] || {}) };
    _.map(res || [], (_d) => {
      if ((this.props.checkDeptList || []).includes(_d?.deptNum)) {
        _.map(_d?.dataList || [], (_l) => {
          let _code = '';
          switch (key) {
            case this.MQTTDeptMessageKey:
              _code = `${_l?.assetNum}${_l?.code}`;
              break;
            case this.MQTTStatusCountKey:
              _code = _l?.assetType || '';
              break;
            case this.MQTTDeptSumKey:
              _code = `${_l?.deptNum}${_l?.code}`;
              break;
            default:
              _code = `${_l?.assetNum}${_l?.code}`;
              break;
          }
          this.MQTTDataObj[key][_code] = { ...(_l || {}), deptNum: _d?.deptNum || '' };
        });
      }
    });
    if (this.MQTTRunning) {
      return;
    }
    this.MQTTRunning = true;

    this.MQTTTime = setTimeout(async () => {
      const mqttKey = {
        MQTTDeptMessageKey: this.MQTTDeptMessageKey,
        MQTTStatusCountKey: this.MQTTStatusCountKey,
        MQTTDeptSumKey: this.MQTTDeptSumKey,
      };
      this.draughtRef?.current?.upDataObj({ ...(this.MQTTDataObj || {}) }, { ...mqttKey });

      this.MQTTRunning = false;
      this.MQTTDataObj = {};
      clearTimeout(this.MQTTTime);
      this.MQTTTime = null;
    }, 500);
  };

  // 请求场站筛选数据
  getPartRes = async () => {
    const params = {
      deptNums: this.props?.checkDeptList || [],
    };
    let res = await getDeptPartData('/pv-control/dept/list/dept/asset/type/status', params);
    let data = await setPartsNum(res?.data || {});
    const { deptNum } = this.props;
    if (res?.statusCode === HttpCode?.SUCCESS) {
      this.isMonitorMQTT = true;
      this.props.dispatch({
        type: 'PhotovoltaicTV/onChangeData',
        payload: {
          partData: data || {},
        },
      });
      this.setState({
        spinLoading: false,
        partRes: data[deptNum] || {},
      });
      setParts(data[deptNum] || {});
    } else {
      this.setState({
        spinLoading: false,
        error: true,
        message: res?.message || '',
      });
    }
    if (!Object.keys(data[deptNum] || {})?.length) {
      this.props?.setOptionChoice(true);
    }
  };

  // 请求场站列表数据
  getSiteRes = async () => {
    const params = {
      assetType: this.state.filterObj?.typeKey || null,
      currentPage: this.page || 1,
      deptNums: this.props?.checkDeptList || [],
      size: pageSize || 10,
      states: this.state.filterObj?.states || [],
      viewId: 1,
    };
    this.props?.setOptionChoice(false);
    let res = await getDeptSiteData('/pv-control/dept/list/dept/asset', params);
    if (res?.statusCode === HttpCode?.SUCCESS) {
      Object.values(res?.data || {}).forEach((_d) => {
        if (_d?.projectType === '风电') {
          _d.treeData = {};
          (_d?.dataList || []).forEach((v) => {
            if (_d.treeData[v?.assetInfo?.jiDianXianLu]) {
              _d.treeData[v?.assetInfo?.jiDianXianLu].children.push(v?.assetInfo?.assetNum || '');
            } else {
              _d.treeData[v?.assetInfo?.jiDianXianLu] = {
                code: v?.assetInfo?.jiDianXianLu || '',
                name: v?.assetInfo?.jiDianXianLuDesc || '',
                children: [v?.assetInfo?.assetNum || ''],
                isAway: true,
                ...(v?.assetInfo || {}),
              };
            }
          });
        }
      });
      if (this.page === 1) {
        this.setState({
          siteRes: res?.data || {},
          siteLoading: false,
          spinLoading: false,
        });
      } else {
        if (this.page * pageSize >= this.props?.total) {
          this.draughtRef?.current?.upScrollLoading(false);
        }
        this.setState({
          siteRes: res?.data || {},
        });
      }
      this.props?.setOptionChoice(true);
      this.draughtRef?.current?.addDate({ ...(res || {}) });
      this.draughtRef?.current?.upData({ ...(res || {}), page: this.page || 1 });
    } else {
      if (this.page === 1) {
        this.setState({
          siteLoading: false,
          spinLoading: false,
        });
      } else {
        this.draughtRef?.current?.upScrollLoading(false);
        Message.error(res?.message || '请求数据失败');
      }
      this.props?.setOptionChoice(true);
    }
    this.draughtRef?.current?.upScrollLoading(false);
  };

  getSiteNumRes = async () => {
    const ALL_ENUM = {
      total_active_power: 'active_power',
      total_daily_power: 'daily_power',
      total_reactive_power: 'reactive_power',
    };
    const params = {
      deptNums: this.props?.checkDeptList || [],
    };
    const { siteRes } = this.state;
    let res = await getDeptNum(params),
      deptSum = {};
    if (res?.statusCode === HttpCode?.SUCCESS) {
      _.map(res?.data || [], (_d) => {
        deptSum[_d?.deptNum] = { ...(_d || {}), treeData: {} };
        if (siteRes[_d?.deptNum] && siteRes[_d?.deptNum]?.projectType === '风电') {
          (siteRes[_d?.deptNum]?.dataList || [])?.filter((v) =>
            Object.values(siteRes[_d?.deptNum]?.treeData || {})?.filter((_t) => {
              if (_t?.children?.includes(v?.assetInfo?.assetNum)) {
                deptSum[_d?.deptNum].treeData[_t?.code] = {
                  ...(deptSum[_d?.deptNum].treeData[_t?.code] || {}),
                };
                Object.keys(_d?.dataInfo || {}).forEach((info) => {
                  if (deptSum[_d?.deptNum].treeData[_t?.code][info]) {
                    deptSum[_d?.deptNum].treeData[_t?.code][info] += Number(
                      v?.assetInfo[ALL_ENUM[info]] || 0,
                    );
                  } else {
                    deptSum[_d?.deptNum].treeData[_t?.code][info] = Number(
                      v?.assetInfo[ALL_ENUM[info]] || 0,
                    );
                  }
                });
              }
            }),
          );
        }
      });
    }
    Object.values(deptSum || {}).forEach((_d) => {
      _.forEach(Object.keys(_d?.treeData || {}), (_t) => {
        _.forEach(Object.keys(_d?.treeData[_t] || {}), (_tr) => {
          if (_tr !== 'total_daily_power') {
            deptSum[_d?.deptNum].treeData[_t][_tr] = getDecimals(
              deptSum[_d?.deptNum].treeData[_t][_tr] / 1000,
              100,
            );
            deptSum[_d?.deptNum].info =
              this.props.deptList?.filter((ds) => ds?.deptNum === _d?.deptNum)[0] || {};
          }
        });
      });
    });
    this.draughtRef?.current?.setDeptSum({ ...(deptSum || {}) });
    this.setState({
      deptSum,
    });
  };

  getAllSiteRes = async () => {
    const params = {
      assetType: this.state.filterObj?.typeKey || null,
      currentPage: this.page || 1,
      deptNums: this.props?.checkDeptList || [],
      size: pageSize || 10,
      states: [],
      viewId: this.props?.optionPageInfo?.id || 0,
    };
    let res = await getDeptSiteData('/pv-control/dept/list/dept/asset', params);
    if (res?.statusCode === HttpCode?.SUCCESS) {
      this.draughtRef?.current?.addDate({ ...(res || {}) });
    }
  };

  // 选择设备回调
  upSiteRes = (obj = {}) => {
    if (!obj?.activeParts?.typeKey) {
      this.props?.setOptionChoice(true);
      return;
    }
    this.page = 1;
    this.draughtRef?.current?.upScrollLoading(true);
    this.setState(
      {
        siteLoading: true,
        filterObj: {
          typeKey: obj?.activeParts?.typeKey || '',
          states: [...obj?._activeStatus.values()].map((_s) => _s?.status || ''),
        },
      },
      async () => {
        await this.getSiteRes();
        await this.getSiteNumRes();
      },
    );
  };

  // 上拉加载回调
  _onLoadData = async (num = 0) => {
    if (this.page * pageSize >= this.props?.total) {
      this.draughtRef?.current?.upScrollLoading(false);
      return;
    }
    this.page = num ? num : this.page + 1;
    this.draughtRef?.current?.upScrollLoading(true);
    await this.getSiteRes();
    await this.getSiteNumRes();
    await this.getAllSiteRes();
  };

  render() {
    const {
      spinLoading,
      message,
      error,
      partRes,
      siteRes,
      deptSum,
      siteLoading,
      isFullScreen,
      isShowFullScreen,
    } = this.state;
    if (spinLoading) {
      return <Spin className={styles.PV_spin} />;
    }
    if (!Object.keys(partRes || {})?.length) {
      return (
        <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
      );
    }
    if (error) {
      return (
        <Empty
          isLight={true}
          isBorder={false}
          icon={ImageRes.system_error}
          description={message || ''}
        />
      );
    }
    const response = {
      partsData: partRes,
      data: siteRes,
      dataSum: deptSum,
    };
    return (
      <div className={styles.PVWrap}>
        {isShowFullScreen ? (
          <div className={styles.PV_control_icon}>
            <MyIcon
              style={{
                fontSize: 16,
              }}
              type={isFullScreen ? 'iconshouhui' : 'iconfangda'}
              onClick={() => this.props.fullScreenChange()}
            />
          </div>
        ) : null}
        <MatrixView
          ref={this.draughtRef}
          crumbsColor="#18a0fb" // 光伏设备二级页面，面包屑字体颜色
          modalCom={EquipmentSecondLevel} //光伏的设备二级弹窗组件
          fanModalCom={FanDetail} //光伏的设备二级弹窗组件
          response={response}
          page={this.page}
          _onLoadData={this._onLoadData.bind(this)}
          upSiteRes={this.upSiteRes.bind(this)}
          siteLoading={siteLoading}
          {...this.props}
          ById={'pv-viewpage'}
        />
      </div>
    );
  }
}

export default PV;
