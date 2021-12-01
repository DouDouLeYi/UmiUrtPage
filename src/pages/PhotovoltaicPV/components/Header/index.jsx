import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import _ from 'lodash';
import moment from 'moment';
import styles from './index.less';
import QueueAnim from 'rc-queue-anim';
import hocModal from '@/components/ModalHoc';
import AlertModal from '@/components/AlertModal';
import { connect } from 'dva';
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { Select, Spin, Tooltip, message } from 'antd';
import { useMount, useUnmount, useSetState, useInterval } from 'ahooks';
import { getDeptHeaderAlertData } from '@/services/monitoring';
import { WEIGHT_ENUM } from '@/pages/helper';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';

const { Option } = Select;

const filterList = dataList => {
  return dataList.map(m => {
    return {
      label: m.deptName,
      value: m.deptNum,
      latitude: m.latitude,
      longitude: m.longitude,
      deptId: m.deptId,
    };
  });
};

const getStionLable = (array, selectId) => {
  let arr = array.filter(n => n.value === selectId);
  if (arr.length > 0) return arr[0]?.label || '';
  return '';
};

const Header = forwardRef(({ deptNum, deptList, checkDeptList, isChoice, _upDataPage }, ref) => {
  const [state, setState] = useSetState({
    dataObj: new window.Map(),
    spinLoading: true,
    isShowTabs: false,
    error: false,
    message: '',
    MQTTData: [],
    showIndex: 0,
  });
  let isMonitorMQTT = false,
    delay = 3000;
  const prefix = 'mainHeader',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_HEADER_ALERT];
  const headerRef = useRef();

  useInterval(() => {
    if (!delay) return;
    if (state.showIndex >= state?.dataObj?.size - 1) {
      setState({
        showIndex: 0,
      });
    } else {
      let ind = state?.showIndex;
      ind += 1;
      setState({
        showIndex: ind,
      });
    }
  }, delay);

  useUnmount(() => {
    clearMqtt({ list: MQTT_LIST, prefix });
    mqttCentre.unsubscribeReconnect(`${prefix}${MQTT_ENUM.ENUM_MAIN_HEADER_ALERT.key}Reconnect`);
  });

  useEffect(() => {
    const { dataObj } = state;
    let _dataObj = dataObj?.size ? new window.Map([...dataObj]) : new window.Map();
    _.map(state.MQTTData || [], _d => {
      if (checkDeptList.includes(_d?.deptNum)) {
        _.map(_d?.dataList || [], _l => {
          const { confirmed = '', id = '' } = _l,
            isConfirmed = Number(confirmed);
          if (dataObj.get(id) && isConfirmed) {
            _dataObj.delete(id);
          } else if (!isConfirmed) {
            _dataObj.set(id, { ..._l });
          }
        });
      }
    });
    setState({
      dataObj: _dataObj.size ? new window.Map([..._dataObj]) : new window.Map(),
    });
  }, [state.MQTTData]);

  const _clientMessage = (res = {}) => {
    if (!isMonitorMQTT) return;
    setState({ MQTTData: res });
  };

  const monitorMqtt = () => {
    clientMqtt({ list: MQTT_LIST, callBack: _clientMessage, prefix });
  };

  const getData = async () => {
    setState({
      spinLoading: true,
    });
    let params = {
      deptNums: checkDeptList || [],
    };
    let res = await getDeptHeaderAlertData(
      '/pv-control/alert/list/dept/asset/warning/message',
      params,
    );
    if (res?.statusCode === HttpCode.SUCCESS) {
      delay = 3000;
      let obj = new window.Map();
      _.map(res?.data?.all?.list || [], _r => {
        obj.set(_r?.id, { ..._r });
      });
      isMonitorMQTT = true;
      setState({
        dataObj: obj?.size ? new window.Map([...obj]) : new window.Map(),
        spinLoading: false,
      });
    } else {
      const text = res?.message || '请求数据失败';
      message.warning(text);
      setState({
        spinLoading: false,
        error: true,
        message: text,
      });
    }
  };

  const _onInit = async () => {
    setState({
      dataObj: new window.Map(),
      error: false,
      message: '',
      MQTTData: [],
      showIndex: 0,
    });
    delay = null;
    await getData();
    monitorMqtt();
    mqttCentre.subscribeReconnect(
      `${prefix}${MQTT_ENUM.ENUM_MAIN_HEADER_ALERT.key}Reconnect`,
      async () => {
        isMonitorMQTT = false;
        let params = {
          deptNums: checkDeptList || [],
        };
        let res = await getDeptHeaderAlertData(
          '/pv-control/alert/list/dept/asset/warning/message',
          params,
        );
        if (res?.statusCode === HttpCode.SUCCESS) {
          let obj = new window.Map();
          _.map(res?.data?.all?.list || [], _r => {
            obj.set(_r?.id, { ..._r });
          });
          isMonitorMQTT = true;
          setState({
            dataObj: obj?.size ? new window.Map([...obj]) : new window.Map(),
          });
        }
      },
    );
  };

  useImperativeHandle(ref, () => {
    return {
      _onInit,
    };
  });

  useMount(async () => {
    await _onInit();
  });

  // 打开告警弹框
  const openAlertModal = () => {
    // 告警弹框
    hocModal.show(
      {
        title: '告警',
        fanSlide: {},
        type: 'realTime',
        _eventSelectData: {},
        _otherParams: { deptNum: '' },
        _props: {
          requestObj: {
            type: '/pv-control/alert/system/alert/type',
            info: '/pv-control/alert/info',
            edit: '/pv-control/alert/batch/edit',
            export: '/pv-control/alert/export',
          },
          buttonPermissions: {
            success: 'PvControlAlertConfirmed',
            clear: 'PvControlAlertDelete',
          },
        },
      },
      AlertModal,
    );
  };

  // 场站切换
  const renderStation = () => {
    const options = filterList(deptList);
    return (
      <div className={styles.hl_deptSelect}>
        <Select
          defaultValue={`${getStionLable(options, deptNum)}`}
          dropdownClassName={styles.select_dropDown}
          bordered={false}
          onChange={(a, b) => {
            _upDataPage(b);
          }}
          disabled={!isChoice}
        >
          {_.map(options || [], (_t, _i) => {
            return (
              <Option
                key={_t?.deptId || _i}
                label={_t?.value || ''}
                value={_t?.label || ''}
                className={styles.select_option}
              >
                {_t?.label || ''}
              </Option>
            );
          })}
        </Select>
      </div>
    );
  };

  const renderLiseSlide = dom => {
    return (
      <div key={state.showIndex} className={`${styles.hra_slide}`}>
        {dom}
      </div>
    );
  };

  const renderQueueAnim = (_slide = {}) => {
    const SHOW_ENUM = ['alertType', 'deptName', 'description', 'createTime'],
      deptSlide = deptList.filter(_d => _d?.deptNum === _slide?.deptNum)[0] || {};

    return (
      <QueueAnim
        className={`${styles.animate_wrap}`}
        type={['bottom', 'top']}
        ease={['easeOutQuart', 'easeInOutQuart']}
      >
        <div className={styles.hra_slide_con} key={_slide?.id}>
          <span
            className={styles.hra_slide_dy}
            style={{
              background: `${WEIGHT_ENUM[_slide?.alertType]?.color ||
                WEIGHT_ENUM.SLIGHT.background}80`,
            }}
          >
            <span
              className={styles.hra_slide_xy}
              style={{
                background: WEIGHT_ENUM[_slide?.alertType]?.color || WEIGHT_ENUM.SLIGHT.color,
              }}
            />
          </span>
          {_.map(SHOW_ENUM, (_s, _i) => {
            let val = '';
            switch (_s) {
              case 'createTime':
                val = moment(_slide[_s]).format('YYYY.MM.DD HH:mm:ss');
                break;
              case 'alertType':
                val = WEIGHT_ENUM[_slide[_s]]?.val || '';
                break;
              case 'deptName':
                val = deptSlide?.deptName || '';
                break;
              default:
                val = _slide[_s] || '';
                break;
            }
            return (
              <span
                key={_i}
                className={`
                      ${styles.hra_slide_inner}
                      ${_s === 'description' ? styles.hra_slide_ellipsisInner : ''}
                      ${_s !== 'alertType' ? styles.hra_slide_borderInner : ''}
                   `}
                style={
                  _s === 'alertType'
                    ? {
                        color: WEIGHT_ENUM[_slide[_s]]?.color || '#FFFFFF',
                      }
                    : {}
                }
              >
                {val}
              </span>
            );
          })}
        </div>
      </QueueAnim>
    );
  };

  // 告警轮播
  const renderAlertInner = () => {
    const list = [...(state.dataObj.values() || [])];
    let aniDom = null;
    if (state?.dataObj?.size) {
      aniDom = renderQueueAnim(list[state?.showIndex]);
    }

    return (
      <div className={styles.headerContainer_right_alert}>
        <div className={styles.hra_num}>告警 {list?.length || 0}</div>
        {state.dataObj?.size ? renderLiseSlide(aniDom) : null}
      </div>
    );
  };

  return (
    <div className={`${styles.headerContainer}`} ref={headerRef}>
      <div className={`${styles.headerContainer_left}`}>
        {renderStation()}

        {/*onClick={handelSwitchTabs}*/}
        <Tooltip placement="bottomLeft" title={'暂未开通'} color="#323539">
          <div className={styles.headerContainer_left_option}>
            <i className={styles.hlo_icon} />
            {/*{renderSwitchTab()}*/}
          </div>
        </Tooltip>
      </div>
      <div className={`${styles.headerContainer_right}`}>
        {state?.spinLoading ? (
          <Spin className={styles.header_alert_loading} />
        ) : (
          <div className={styles.headerContainer_right_content} onClick={openAlertModal}>
            {renderAlertInner()}
            <i className={styles.headerContainer_right_icon} />
          </div>
        )}
      </div>
      {state.isShowTabs ? (
        <div
          className={styles.deptOption_mask}
          onClick={() => setState({ isShowTabs: !state.isShowTabs })}
        />
      ) : null}
    </div>
  );
});

export default connect(
  ({ PhotovoltaicTV }) => ({
    deptList: PhotovoltaicTV?.deptList || [],
    checkDeptList: PhotovoltaicTV?.checkDeptList || [],
  }),
  null,
  null,
  { forwardRef: true },
)(Header);
