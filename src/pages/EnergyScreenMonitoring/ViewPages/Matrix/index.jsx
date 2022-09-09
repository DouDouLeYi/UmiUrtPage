import React from 'react';
import _ from 'lodash';
import styles from './index.less';
import Empty from '#/components/Empty/index';
import MatrixView from '@/components/MatrixView';
import { connect } from 'dva';
import { Spin, Message } from 'antd';
import { HttpCode } from '#/utils/contacts';
import { ImageRes } from '@/assets/img/control/index';
import { iconUrl } from '@/pages/helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { MQTT_ENUM } from '@/pages/EnergyScreenMonitoring/helper';
import { getDeptNum } from '@/services/energyStorageDeviceMonitoring';
import { clientMqtt, clearMqtt, setPartsNum, setParts } from '@/pages/helper';
import EquipmentSecondLevel from '@/pages/EnergyScreenMonitoring/components/EquipmentSecondLevel';
import { getDeptPartData, getDeptSiteData } from '@/services/monitoring';

const pageSize = 10,
  MyIcon = createFromIconfontCN({ scriptUrl: iconUrl });
@connect(
  ({ PhotovoltaicTVMqtt, PhotovoltaicTV }) => ({
    total: PhotovoltaicTV?.deptList?.length - 1,
    partData: PhotovoltaicTV?.partData || {},
    siteData: PhotovoltaicTVMqtt?.siteData || {},
  }),
  null,
  null,
  { forwardRef: true },
)
class Matrix extends React.Component {
  matrixRef = React.createRef();

  page = 1;
  prefix = 'screenMatrix';
  mqttList = [];
  isMonitorMQTT = false;
  MQTTDataObj = {};
  constructor(props) {
    super(props);
    this.state = {
      siteRes: {},
      partRes: {},
      spinLoading: true,
      siteLoading: false,
      message: '',
      filterObj: {},
      isFullScreen: false,
      isShowFullScreen: false,
      siteSingleIds: {},
      siteSingleData: {},
    };
  }

  componentDidMount() {
    this._onInit();
  }

  componentWillUnmount() {
    clearMqtt({ list: this.mqttList, prefix: this.prefix });
  }

  _upData = () => {
    this.page = 1;
  };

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

  _onInit = async () => {
    this.props?.setOptionChoice(false);
    this.setState({
      spinLoading: true,
    });
    await this.getPartRes();
    await this.monitorMqtt();
    // mqttCentre.subscribeReconnect(`${this.prefix}${MQTT_ENUM.ENUM_MAIN_HEADER_ALERT.key}Reconnect`, async () => {
    //   this.isMonitorMQTT = false;
    //   const params = {
    //     deptNums: this.props?.checkDeptList||[]
    //   };
    //   let res = await getDeptPartData('/energystorage/dept/list/dept/asset/type/status', params);
    //   let data = await setPartsNum(res?.data||{});
    //   const { deptNum } = this.props;
    //   if(res?.statusCode === HttpCode?.SUCCESS){
    //     this.isMonitorMQTT = true;
    //     this.props.dispatch({
    //       type: 'PhotovoltaicTV/onChangeData',
    //       payload: {
    //         partData: data || {}
    //       }
    //     });
    //     this.setState({
    //       partRes: data[deptNum] || {},
    //     });
    //   }
    // });
  };

  monitorMqtt = () => {
    const mqttStaticObj = {
      side: 'web',
      mqttType: 'common',
    };
    this.props.checkDeptList?.forEach((c) => {
      this.mqttList.push(
        {
          ...mqttStaticObj,
          value: '/manageStatus',
          deptNum: c,
          key: `${c}MatrixManageStatus`,
        },
        {
          ...mqttStaticObj,
          value: '/assetMessage',
          deptNum: c,
          key: `${c}MatrixAssetMessage`,
        },
      );
    });
    clientMqtt({
      list: this.mqttList,
      callBack: this._clientMessage.bind(this),
      prefix: this.prefix,
    });
  };

  _clientMessage = (res, key = '', topic = '') => {
    if (!this.isMonitorMQTT) return;
    if (topic === 'manageStatus') {
      Object.keys(res)?.forEach((r) => {
        let data = {},
          topicKey = '';
        res[r]?.forEach((d) => {
          if (r === 'pushMqttStatusList') {
            topicKey = `${this.prefix}AssetMessage`;
            data[d?.assetNum] = { ...d, code: d?.label || '' };
          } else {
            topicKey = `${this.prefix}StatusCount`;
            data[d?.deptNum] = { ...d, assetType: d?.thirdClass || '' };
          }
        });

        const obj = {
          res: Object.values(data),
          key: topicKey,
          topic,
          prefix: this.prefix,
        };
        this.mqttMessage(obj);
      });
    } else {
      let data = { deptData: [], assetData: [] },
        topicKey = '';
      res?.forEach((r) => {
        if (r?.deptNum) {
          data.deptData.push({ ...r, code: r?.label });
          topicKey = `${this.prefix}DeptMessage`;
        } else if (r?.assetNum) {
          data.assetData.push({ ...r, code: r?.label });
          topicKey = `${this.prefix}AssetMessage`;
        }
      });

      Object.values(data)?.forEach((d) => {
        const obj = {
          res: d,
          key: topicKey,
          topic,
          prefix: this.prefix,
        };
        this.mqttMessage(obj);
      });
    }
  };

  mqttMessage = (obj = {}) => {
    const { prefix = '', key = '', res = [] } = obj;
    this.MQTTDeptMessageKey = `${prefix}AssetMessage`;
    this.MQTTStatusCountKey = `${prefix}StatusCount`;
    this.MQTTDeptSumKey = `${prefix}DeptMessage`;
    this.MQTTDataObj[key] = { ...(this.MQTTDataObj[key] || {}) };
    _.map(res || [], (_l) => {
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
      this.MQTTDataObj[key][_code] = { ...(_l || {}), deptNum: _l?.deptNum || '' };
    });
    if (this.MQTTRunning) {
      return;
    }
    this.MQTTRunning = true;

    this.MQTTTime = setTimeout(async () => {
      const _key = {
        MQTTDeptMessageKey: this.MQTTDeptMessageKey,
        MQTTStatusCountKey: this.MQTTStatusCountKey,
        MQTTDeptSumKey: this.MQTTDeptSumKey,
      };
      this.matrixRef?.current?.upDataObj({ ...(this.MQTTDataObj || {}) }, { ..._key });

      this.MQTTRunning = false;
      this.MQTTDataObj = {};
      clearTimeout(this.MQTTTime);
      this.MQTTTime = null;
    }, 500);
  };

  // 请求场站筛选数据
  getPartRes = async () => {
    const { deptNum, checkDeptList, menuCode } = this.props;

    const params = {
      deptNums: checkDeptList || [],
      menuCode,
    };
    let res = await getDeptPartData('/common-monitor/common/deviceStatus/deviceStatusInfo', params);
    let data = await setPartsNum(res?.data || {});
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
        message: res?.message || '',
      });
    }
    if (!Object.keys(data[deptNum] || {})?.length) {
      this.props?.setOptionChoice(true);
    }
  };

  // 请求场站列表数据
  getSiteRes = async () => {
    const { menuCode } = this.props;
    const params = {
      deptNumList: this.props?.checkDeptList || [],
      currentPage: this.page || 1,
      menuCode,
      modularCode: 'assetMatrix',
      size: pageSize || 10,
      stateList: this.state.filterObj?.states || [],
      thirdClassList: this.state.filterObj?.typeKey || [],
    };
    this.props?.setOptionChoice(false);
    let res = await getDeptSiteData('/common-monitor/common/listAssetBusinessDatas', params);
    if (res?.statusCode === HttpCode?.SUCCESS) {
      let siteSingleIds = {},
        siteSingleData = {};
      _.map(res?.dataList || [], (_t) => {
        siteSingleIds[_t?.deptNum] = {
          deptNum: _t?.deptNum || '',
          systemType: _t?.thirdClass || '',
          ids: [],
          isAway: true,
        };
        _.map(_t?.deptDataList || [], (_s) => {
          if (!siteSingleIds[_t?.deptNum].ids.includes(_s?.assetInfo?.assetNum)) {
            siteSingleIds[_t?.deptNum].ids.push(_s?.assetInfo?.assetNum);
          }
          siteSingleData[_s?.assetInfo?.assetNum] = { ...(_s || {}) };
        });
      });
      if (this.page === 1) {
        this.setState({
          siteRes: res?.data || {},
          siteLoading: false,
          spinLoading: false,
          siteSingleIds,
          siteSingleData,
        });
      } else {
        if (this.page * pageSize >= this.props?.total) {
          this.matrixRef?.current?.upScrollLoading(false);
        }
        this.setState({
          siteRes: res?.data || {},
        });
      }
      this.props?.setOptionChoice(true);
      this.matrixRef?.current?.addDate({ ...(res || {}) });
      this.matrixRef?.current?.upData({ ...(res || {}), page: this.page || 1 });
    } else {
      if (this.page === 1) {
        this.setState({
          siteLoading: false,
          spinLoading: false,
        });
      } else {
        this.matrixRef?.current?.upScrollLoading(false);
        Message.error(res?.message || '请求数据失败');
      }
      this.props?.setOptionChoice(true);
    }
    this.matrixRef?.current?.upScrollLoading(false);
  };

  getAllSiteRes = async () => {
    const { menuCode } = this.props;
    const params = {
      deptNumList: this.props?.checkDeptList || [],
      currentPage: this.page || 1,
      menuCode,
      modularCode: 'assetMatrix',
      size: pageSize || 10,
      stateList: [],
      thirdClassList: this.state.filterObj?.typeKey || [],
    };
    let res = await getDeptSiteData('/common-monitor/common/listAssetBusinessDatas', params);
    if (res?.statusCode === HttpCode?.SUCCESS) {
      this.matrixRef?.current?.addDate({ ...(res || {}) });
    }
  };

  // 选择设备回调
  upSiteRes = (obj = {}) => {
    const isTrue =
      JSON.stringify(Object.keys(this.state.partRes)) ===
      JSON.stringify(Object.keys(obj?.activeParts));
    if (!isTrue && !obj?.activeParts?.typeKey) {
      this.props?.setOptionChoice(true);
      return;
    }
    this.page = 1;
    this.matrixRef?.current?.upScrollLoading(true);
    this.setState(
      {
        siteLoading: true,
        filterObj: {
          typeKey: isTrue ? Object.keys(this.state.partRes) : [obj?.activeParts?.typeKey || ''],
          states: [...obj?._activeStatus.values()].map((_s) => _s?.status || ''),
        },
      },
      () => {
        this.getSiteRes();
      },
    );
  };

  // 上拉加载回调
  _onLoadData = (num = 0) => {
    if (this.page * pageSize >= this.props?.total) {
      this.matrixRef?.current?.upScrollLoading(false);
      return;
    }
    this.page = num ? num : this.page + 1;
    this.matrixRef?.current?.upScrollLoading(true);
    this.getSiteRes();
    this.getAllSiteRes();
  };

  render() {
    const {
      spinLoading,
      message,
      partRes,
      siteRes,
      siteLoading,
      isFullScreen,
      isShowFullScreen,
      siteSingleIds,
      siteSingleData,
    } = this.state;
    if (spinLoading) {
      return (
        <div className={styles.matrix_spin}>
          <Spin className={styles.spin} />
        </div>
      );
    }
    if (!Object.keys(partRes || {})?.length) {
      return (
        <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
      );
    }
    if (message) {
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
      siteSingleIds: siteSingleIds,
      siteSingleData: siteSingleData,
    };
    return (
      <div className={styles.matrix}>
        {isShowFullScreen ? (
          <div className={styles.full_screen_icon}>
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
          ref={this.matrixRef}
          crumbsColor="#6CF9F9" //储能设备二级页面，面包屑字体颜色
          modalCom={EquipmentSecondLevel} //储能的设备二级弹窗组件
          fanModalCom={EquipmentSecondLevel}
          response={response}
          disableDept={false}
          page={this.page}
          _onLoadData={this._onLoadData.bind(this)}
          upSiteRes={this.upSiteRes.bind(this)}
          siteLoading={siteLoading}
          isShowScheduleStip={false}
          isShowImg={true}
          ById={'matrix-viewpage'}
          itemSize={{ oW: 204, oH: 84, autoH: true }}
          pagesType="energyScreen"
          {...this.props}
        />
      </div>
    );
  }
}

export default Matrix;
