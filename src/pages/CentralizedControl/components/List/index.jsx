import React from 'react';
import styles from './index.less';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import { listBusinessValues } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import { DEPT_CODE_ENUM, REVEAL_DATA } from '@/pages/CentralizedControl/helper';
import { ImageRes } from '@/assets/img/control';
import { Empty } from 'antd';
import emitter from '#/utils/events';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { mqttCentre } from '#/utils/mqttCentre';
import { selectDeptMenuCodeModal } from '@/pages/CentralizedControl/helper';
import { currency } from '@/pages/CentralizedControl/js/currency';
import ScheduleStip from '@/pages/CentralizedControl/components/ScheduleStip';
import { isEqual } from 'lodash';

const SWITCH_STYLE = {
    //开关样式
    shut: { color: '#9DA0A6', fontWeight: 'normal' }, //关
    open: { color: '#18A0FB', fontWeight: 'bolder' }, //开
  },
  calculationModal = [
    {
      divisor: 'P',
      coverDivisor: 'rated_P',
      key: 'powerPercentage',
    },
    {
      // 电流
      divisor: 'Ia',
      coverDivisor: 'EDDL',
      key: 'EDDLPowerPercentage',
    },
    {
      // 电压
      divisor: 'Ua',
      coverDivisor: 'EDDY',
      key: 'EDDYPowerPercentage',
    },
  ];
class List extends React.Component {
  MQTTList = [];
  prefix = 'list';
  mqttObj = {};
  mqttTimer = null;
  isMqtt = false;
  getApiDataTime = null;
  mqttConnectDataTime = null;

  constructor(props) {
    super(props);
    this.state = {
      spinLoading: true,
      errorMessage: '',
      flex: props?.flex || 'initial',
      data: { ...(props?.responseData || {}) },
      selectDeptObj: props?.selectDeptObj ?? {},
      activeAsset: props?.activeChildAsset?.assetNum
        ? props?.activeChildAsset
        : props?.activeAsset?.assetNum
        ? props?.activeAsset
        : currency?.activeAsset || {},
      activeParts: props?.activeParts || {},
      currentActiveAsset: { ...(props?.activeChildAsset || props?.activeAsset || {}) },
      menuCode: props.menuCode || '',
    };
    this._getListMqttDataSide = this.getListMqttDataSide.bind(this);
  }

  async shouldComponentUpdate(nextProps, nextState) {
    if (nextProps.selectDeptObj !== nextState.selectDeptObj) {
      nextState.selectDeptObj = nextProps.selectDeptObj;
      nextState.spinLoading = true;
      nextState.menuCode = nextProps.menuCode;
      await this.getDeptMqttData();
      await clearMqtt({ list: this.MQTTList, prefix: this.prefix });
      this.MQTTList = [];
      this.monitorMqttChange();
    }
    return true;
  }

  async componentDidMount() {
    emitter.on('onDeptDatas', this._getListMqttDataSide);
    if (!this.props?.responseData) {
      await this.getDeptMqttData();
    }
    this.monitorMqttChange();
    mqttCentre.subscribeReconnect(`${this.prefix}Reconnect`, async () => {
      this.mqttConnectDataTime = new Date() * 1;
      const { apiParams = {}, selectDeptObj = {} } = this.props;
      const { activeAsset = {}, menuCode = '' } = this.state;
      const params = {
        modularCode: apiParams?.modularCode || '',
        assetNumList: activeAsset?.assetNum ? [activeAsset?.assetNum] : [],
        deptNumList: activeAsset?.assetNum ? [] : Object.keys(selectDeptObj || {}),
        menuCode,
      };

      let res = await listBusinessValues(params);
      if (res?.statusCode === HttpCode.SUCCESS) {
        let objd = { all: {} };
        res?.dataList?.forEach((d) => {
          let o = {};
          d?.deptDataList?.forEach((s) => {
            o[s?.label] = {
              ...s,
              value: s?.value || '',
              numValue: s?.dataType === 'int' ? Number(s?.value || 0) : s?.value || '',
            };
            if (['secondPageOperationIndex', 'operationIndex']?.includes(apiParams?.modularCode)) {
              if (objd.all[s?.label]) {
                objd.all[s?.label].value += Number(o[s?.label]?.numValue || 0);
              } else {
                objd.all[s?.label] = { ...s, value: Number(o[s?.label]?.numValue || 0) };
              }
            }
          });
          objd[d?.deptNum] = { ...o };
        });
        if (this.mqttConnectDataTime < this.getApiDataTime) return;
        this.setState({
          data: objd,
        });
      }
    });
  }

  componentWillUnmount() {
    mqttCentre.unsubscribeReconnect(`${this.prefix}Reconnect`);
    clearMqtt({ list: this.MQTTList, prefix: this.prefix });
    emitter.off('onDeptDatas', this._getListMqttDataSide);
  }

  monitorMqttChange = () => {
    const { selectDeptObj = {}, apiParams = {} } = this.props;
    const { menuCode = '' } = this.state;
    this.MQTTList = [];
    Object.keys(selectDeptObj || {})?.forEach((s) => {
      this.MQTTList.push({
        key: `${apiParams?.modularCode || ''}List${s}`,
        side: 'web',
        value: '/#',
        isWildcard: true,
        mqttType: 'common',
        menuCode,
        deptNum: s,
      });
    });

    clientMqtt({
      list: this.MQTTList,
      callBack: this.clientMessage.bind(this),
      prefix: this.prefix,
    });
  };

  clientMessage = (res, key, topic = '') => {
    const { activeAsset = {}, spinLoading, data = {} } = this.state;
    if (spinLoading) return;
    let dataObj = JSON.parse(JSON.stringify(data));
    if (!Object.keys(dataObj)?.length) return;

    if (topic !== 'assetMessage') return;
    res?.forEach((r) => {
      const { deptNum = '', label = '', value = '', assetNum = '' } = r || {};
      const mNum = deptNum || currency?.assetObj[assetNum]?.deptNum || '';
      if (
        topic === 'assetMessage' &&
        (activeAsset?.assetNum
          ? activeAsset?.assetNum === assetNum
          : dataObj[deptNum] && dataObj[deptNum][label])
      ) {
        if (this.mqttObj[mNum]) {
          this.mqttObj[mNum][label] = {
            label,
            value,
            numValue: r?.dataType === 'int' ? Number(r?.value || 0) : r?.value || '',
          };
        } else {
          this.mqttObj[mNum] = {
            [label]: {
              label,
              value,
              numValue: r?.dataType === 'int' ? Number(r?.value || 0) : r?.value || '',
            },
          };
        }
      }
    });

    if (this.isMqtt) return;
    this.isMqtt = true;
    this.mqttTimer = setTimeout(() => {
      Object.keys(this.mqttObj || {})?.forEach((m) => {
        Object.keys(this.mqttObj[m] || {})?.forEach((ms) => {
          if (dataObj.all[ms]) {
            dataObj.all[ms].value -= Number(dataObj[m][ms]?.numValue || 0);
            dataObj.all[ms].value += Number(this.mqttObj[m][ms]?.numValue || 0);
            dataObj.all[ms].value = dataObj?.all[ms]?.value?.toFixed(2);
          }
          if (dataObj[m][ms]) dataObj[m][ms].value = this.mqttObj[m][ms]?.value || '';
          if (dataObj[m][ms]) dataObj[m][ms].numValue = Number(this.mqttObj[m][ms]?.value || 0);

          calculationModal?.forEach((c) => {
            if (c?.divisor === ms && dataObj[m][ms]) {
              dataObj[m][ms][c?.key] = Math.ceil(
                ((dataObj[m][ms]?.value || 0) / (dataObj[m][c?.coverDivisor]?.value || 0)) * 10,
              );
            }
          });
        });
      });
      this.setState({
        data: dataObj,
      });
      this.mqttObj = {};
      this.isMqtt = false;
      clearTimeout(this.mqttTimer);
      this.mqttTimer = null;
    }, 500);
  };

  getListMqttDataSide = () => {
    const { activeAsset = {}, currentActiveAsset = {} } = this.state;
    let obj = this.props?.activeAsset?.assetNum
      ? this.props?.activeAsset
      : currency?.activeAsset || {};
    if (
      !currency?.activeAsset?.assetNum ||
      !activeAsset?.assetNum ||
      currency?.activeAsset?.assetNum === activeAsset?.assetNum ||
      this.props?.activeAsset?.assetNum === activeAsset?.assetNum ||
      currentActiveAsset?.assetNum === activeAsset?.assetNum
    )
      return;
    this.setState(
      {
        activeAsset: obj,
        spinLoading: true,
      },
      () => {
        this.getDeptMqttData();
      },
    );
  };

  getDeptMqttData = () => {
    let deptNumList = [];
    if (!this.state.activeAsset?.assetNum) {
      deptNumList = Object.keys(this.state?.selectDeptObj || {});
    }
    this.init(deptNumList);
  };

  setParts = (deptNumList, parts = {}) => {
    this.setState(
      {
        activeParts: parts,
      },
      () => {
        this.init(deptNumList);
      },
    );
  };

  setActiveAsset = (obj = {}) => {
    this.setState(
      {
        activeAsset: obj,
        currentActiveAsset: obj,
      },
      () => {
        this.getDeptMqttData();
      },
    );
  };

  init = async (deptNumList) => {
    this.getApiDataTime = new Date() * 1;
    const { apiParams = {} } = this.props;
    const { activeAsset = {}, activeParts = {}, menuCode = '' } = this.state;
    this.setState({
      spinLoading: true,
    });
    const params = {
      modularCode: `${activeParts?.partCode || ''}${apiParams?.modularCode || ''}`,
      assetNumList: activeAsset?.assetNum ? [activeAsset?.assetNum] : [],
      deptNumList: activeAsset?.assetNum ? [] : [...deptNumList],
      menuCode,
    };

    let res = await listBusinessValues(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let objd = { all: {} };
      res?.dataList?.forEach((d) => {
        let o = {};
        d?.deptDataList?.forEach((s) => {
          o[s?.label] = {
            ...s,
            value: s?.value || '',
            numValue: s?.dataType === 'int' ? Number(s?.value || 0) : s?.value || '',
          };
          calculationModal?.forEach((c) => {
            if (c?.divisor === s?.label) {
              o[s?.label][c?.key] = Math.ceil(
                ((o[s?.label]?.numValue || 0) /
                  d?.deptDataList?.filter((ds) => ds?.label === c?.coverDivisor)[0]?.value || 0) *
                  10,
              );
            }
          });
          if (['secondPageOperationIndex', 'operationIndex']?.includes(apiParams?.modularCode)) {
            if (objd.all[s?.label]) {
              objd.all[s?.label].value += Number(o[s?.label]?.numValue || 0);
            } else {
              objd.all[s?.label] = { ...s, value: Number(o[s?.label]?.numValue || 0) };
            }
            objd.all[s?.label].value = Number(objd?.all[s?.label]?.value || 0);
          }
        });
        objd[d?.deptNum] = { ...o };
      });

      this.setState({
        spinLoading: false,
        data: objd,
      });
    } else {
      this.setState({
        spinLoading: false,
        errorMessage: res?.message || '请求接口失败',
      });
    }
  };

  renderSlide = (slide = {}) => {
    const { flex = '' } = this.state;
    return (
      <>
        <div className={styles.list_slide_tit}>
          {slide?.name || ''}
          {slide?.label === 'status' &&
          Object.keys(currency?.assetObj[slide?.assetNum]?.eventObj?.limitRun || {})?.length ? (
            <img
              className={styles.lst_limit}
              src={require('@/pages/CentralizedControl/assets/icon_xdyxICON.png')}
            />
          ) : null}
          {(flex !== 'column-reverse' || slide?.label !== DEPT_CODE_ENUM.manageStatus) &&
          slide?.unitName
            ? `(${slide?.unitName || ''})`
            : null}
          {slide?.powerPercentage ? (
            <ScheduleStip
              val={slide?.powerPercentage || 0}
              color={'rgba(48, 212, 133, 0.7)'}
              size={'large'}
            />
          ) : null}
          {slide?.EDDLPowerPercentage ? (
            <ScheduleStip
              val={slide?.EDDLPowerPercentage || 0}
              color={'rgba(48, 212, 133, 0.7)'}
              size={'large'}
            />
          ) : null}
          {slide?.EDDYPowerPercentage ? (
            <ScheduleStip val={slide?.EDDYPowerPercentage || 0} color={'#0075ff'} size={'large'} />
          ) : null}
        </div>
        {slide.dataType === 'lamp' ? (
          <img
            src={slide?.defaultValue === slide?.value ? ImageRes.blub_false : ImageRes.blub_true}
            className={styles.img}
          />
        ) : null}
        {slide.dataType === 'switch' ? (
          <p>
            <span style={slide?.value * 1 ? SWITCH_STYLE.open : SWITCH_STYLE.shut}>开</span>
            <span style={slide?.value * 1 ? SWITCH_STYLE.open : SWITCH_STYLE.shut}>/</span>
            <span style={!(slide?.value * 1) ? SWITCH_STYLE.open : SWITCH_STYLE.shut}>关</span>
          </p>
        ) : null}
        {slide.dataType !== 'lamp' && slide.dataType !== 'switch' ? (
          <span className={styles.list_slide_val}>
            {slide?.label === DEPT_CODE_ENUM.manageStatus ? (
              <span
                className={styles.lsv_c}
                style={{ background: REVEAL_DATA[slide?.value]?.color || REVEAL_DATA.run.color }}
              />
            ) : null}
            {this.onSlideDataType(slide)}
          </span>
        ) : null}
      </>
    );
  };

  onSlideDataType(slide) {
    if (isEqual(slide?.value, '')) return '--';
    if (slide?.label === DEPT_CODE_ENUM.manageStatus) return slide?.realState ?? '';
    let val = NaN;
    if (slide.dataType === 'int') {
      val = Math.floor(slide?.value * 100) / 100;
    }
    if (slide.dataType === 'double') {
      val = (Math.floor(slide?.value * 100) / 100).toFixed(2);
    }
    if (!isNaN(val)) return val;
    return slide?.value ?? '--';
  }

  render() {
    const { data = {}, flex = '', spinLoading, activeAsset = {}, menuCode = '' } = this.state;
    const { selectDeptObj = {}, apiParams = {}, deptList = [] } = this.props || {};
    let deptN = activeAsset?.deptNum
      ? activeAsset?.deptNum
      : selectDeptMenuCodeModal.checkbox?.includes(menuCode)
      ? 'all'
      : Object.keys(selectDeptObj)[0] || '';
    if (spinLoading) return <SpinLoading />;
    const showData = [],
      styleName = `list_slide${flex}`;
    Object.keys(data[deptN] || {})?.forEach((d) => data[deptN][d]?.display && showData.push(d));
    return (
      <div
        className={`${styles.list} ${!showData?.length ? styles.centerList : ''} ${
          showData?.length === 0 ? styles.list_empty : ''
        }
        ${apiParams?.modularCode === 'DeptMessage' ? styles.spaceBetList : ''}
        `}
      >
        {apiParams?.modularCode === 'assetRealTimeData' && showData?.length ? (
          <div className={styles[styleName]} style={{ flexDirection: flex }}>
            {this.renderSlide({
              assetNum: currency?.activeAsset?.assetNum || '',
              display: 1,
              label: 'manageStatus',
              name: currency?.activeAsset?.assetName || '',
              unitName: '',
              value: currency?.assetObj[currency?.activeAsset?.assetNum]?.manageStatus || 'run',
              realState: currency?.assetObj[currency?.activeAsset?.assetNum]?.statusDesc || '',
            })}
          </div>
        ) : null}
        {menuCode === 'CenterMonitor' &&
        apiParams?.modularCode === 'operationIndex' &&
        Object.keys(selectDeptObj || {})?.length > 1 &&
        showData?.length ? (
          <div className={styles[styleName]} style={{ flexDirection: flex }}>
            {this.renderSlide({
              display: 1,
              name: '场站个数',
              unitName: '个',
              value: deptList?.length || 0,
            })}
          </div>
        ) : null}
        {showData?.length ? (
          showData?.map((d) => {
            const slide = data[deptN][d] || {};
            return (
              <div key={d} className={styles[styleName]} style={{ flexDirection: flex }}>
                {this.renderSlide(slide)}
              </div>
            );
          })
        ) : (
          <Empty
            imageStyle={{ height: '80px' }}
            image={ImageRes.work_empty}
            description="暂无数据"
          />
        )}
      </div>
    );
  }
}
export default List;
