import React, { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import { ImageRes } from '@/assets/img/control/index';
import Marquee from '@/components/Marquee';
import AlertModal from '@/components/AlertModal';
import { Cascader, Select, Spin } from 'antd';
import { SWITCH_VIEW_IMG, SWITCH_VIEW_NAME } from '../../helper';
import styles from './style.less';
import _ from 'lodash';
import message from '#/components/Message';
import { HttpCode } from '#/utils/contacts';
import { statistical } from '@/utils/statistical';
import QueueAnim from 'rc-queue-anim';
import PropTypes from 'prop-types';
import { mqttCentre } from '#/utils/mqttCentre';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { connect } from 'dva';
import { useMount, useUnmount } from 'ahooks';
import { getDeptHeaderAlertData } from '@/services/monitoring';
const { Option } = Select;

const topology_filterList = dataList => {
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
  if (arr.length > 0) return arr[0].label;
  return '';
};

const ALERT_SHOW_ENUM = [
    {
      name: 'alertType',
    },
    {
      name: 'deptName',
      line: true,
    },
    {
      name: 'description',
      line: true,
      ellipsis: true,
    },
    {
      name: 'createTime',
      line: true,
    },
  ],
  modalInfo = { title: '告警', type: 'realTime' },
  MQTT_LIST = [{ key: 'AlertMessage', value: '/alertMessage', side: 'web' }],
  prefix = 'mainHeader';

const SwitchTab = ({ tabs, handelTabView, pageOperate, show }) => {
  return (
    <QueueAnim className={styles.switch_tab} type={['top', 'top']} duration={200}>
      {show ? (
        <div key="tab-motion">
          {tabs.map((item, index) => {
            const { deptViewType } = item;
            return (
              <div
                className={pageOperate === deptViewType ? styles.item_active : styles.item}
                onClick={() => handelTabView(item, SWITCH_VIEW_NAME[deptViewType])}
                key={index}
              >
                <img alt="" src={SWITCH_VIEW_IMG[deptViewType]} />
                <span>{SWITCH_VIEW_NAME[deptViewType]}</span>
                <div className={styles.active}>
                  <i />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </QueueAnim>
  );
};
const Index = forwardRef(
  (
    {
      tabs = [],
      dataList = [],
      /* eslint-disable */
      deptNum = this.props.deptNum,
      // stationInfo = {},
      onChangeStation,
      setDeptNumAndId,
      handelTabView,
      pageOperate = '',
      switchStatus = true,
    },
    ref,
  ) => {
    const [isTab, setTab] = useState(false);
    const [iconD, setIconD] = useState(false);
    const [alertLoading, setLoading] = useState(true);
    const [alertObj, setAlertObj] = useState({});
    // const [weatherInfo, setWeatherInfo] = useState({ ...(stationInfo || {}) });
    const marqueeRef = useRef(null);

    // const showModal = () => {
    //   //气象信息模态框
    //   WeatherModal.show({
    //     title: '气象信息',
    //     closeIcon: ImageRes.close,
    //   });
    // };
    const getHeaderData = async () => {
      const params = { deptNums: [deptNum] };
      let res = await getDeptHeaderAlertData(
        '/new-control/init/list/dept/asset/warning/message',
        params,
      );
      if (res?.statusCode === HttpCode.SUCCESS) {
        let alertObj1 = new window.Map();
        _.map(Object.keys(res?.data || {}), _t => {
          const deptSlide = res?.data[_t] || {};
          _.map(deptSlide?.list || [], _s => {
            if (!alertObj1.has(_s?.id)) {
              alertObj1.set(_s?.id, { ...(_s || {}) });
            }
          });
        });
        setAlertObj(alertObj1);
        setLoading(false);
      } else {
        const text = res?.message || '请求数据失败';
        message.warning(text);
        setLoading(false);
      }
    };

    const monitorMqtt = () => {
      // if(alertLoading) return;
      clientMqtt({
        list: MQTT_LIST,
        deptNum,
        callBack: res => marqueeRef?.current?.mqttMessage && marqueeRef?.current?.mqttMessage(res),
        prefix,
      });
    };
    const onInit = async () => {
      setLoading(true);
      await getHeaderData();
      await monitorMqtt();
      mqttCentre.subscribeReconnect(`${prefix}Reconnect`, async () => {
        const params = { deptNums: [deptNum] };
        let res = await getDeptHeaderAlertData(
          '/new-control/init/list/dept/asset/warning/message',
          params,
        );
        if (res?.statusCode === HttpCode.SUCCESS) {
          let alertObj1 = new window.Map();
          _.map(Object.keys(res?.data || {}), _t => {
            const deptSlide = res?.data[_t] || {};
            _.map(deptSlide?.list || [], _s => {
              if (!alertObj1.has(_s?.id)) {
                alertObj1.set(_s?.id, { ...(_s || {}) });
              }
            });
          });
          setAlertObj(alertObj1);
        }
      });
    };

    useMount(() => {
      onInit();
    });

    useImperativeHandle(ref, () => {
      //获取子组件ref
      return {
        onInit,
      };
    });

    useUnmount(() => {
      clearMqtt({ list: MQTT_LIST, prefix });
      mqttCentre.unsubscribeReconnect(`${prefix}Reconnect`);
    });

    // useEffect(() => {
    //   setWeatherInfo(stationInfo);
    // }, [stationInfo]);

    const _onStationRender = () => {
      const options = topology_filterList(dataList);
      return (
        <div className={styles.station}>
          <Cascader
            disabled={true}
            options={options}
            onPopupVisibleChange={() => {
              setIconD(!iconD);
            }}
            className={styles.cascader}
            popupClassName={styles.popup}
            dropdownMatchSelectWidth={false}
            getPopupContainer={triggerNode => triggerNode.parentNode}
            allowClear={false}
            value={[deptNum]}
            onChange={value => {
              onChangeStation(value);
            }}
          >
            <a className={styles.breadcrumbbox}>
              <img className={styles.icon} src={ImageRes.nav_icon_fan} />
              <div className={styles.breadcrumbtext}>
                <Select
                  defaultValue={`${getStionLable(options, deptNum)}`}
                  dropdownClassName={styles.select_dropDown}
                  bordered={false}
                  onChange={(a, b) => {
                    setDeptNumAndId(b?.label || '', b?.key || '', true);
                    // setWeatherInfo({});
                  }}
                  disabled={!switchStatus}
                >
                  {(options || []).map((_t, _i) => {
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
              {/*<div className={styles.suffix1}/>*/}
              {/*<img*/}
              {/*className={styles.suffix}*/}
              {/*style={{ transform: iconD ? 'rotate(0deg)' : 'rotate(180deg)' }}*/}
              {/*src={ImageRes.icon_select}*/}
              {/*/>*/}
            </a>
          </Cascader>
        </div>
      );
    };

    const handelTab = (obj, name = '') => {
      if (obj.deptViewType !== pageOperate) {
        statistical('视图切换', '点击', name, obj.deptNum);
        handelTabView(obj);
        setTab(!isTab);
      }
    };

    const handelSwitchBtn = () => {
      if (!switchStatus) return;
      setTab(!isTab);
    };

    return (
      <div className={styles.wrap_header}>
        <div className={styles.wrap_left}>
          {_onStationRender()}
          <div className={styles.switch} onClick={handelSwitchBtn}>
            <img src={ImageRes.icon_switch} />
            <SwitchTab
              tabs={tabs}
              handelTabView={handelTab}
              pageOperate={pageOperate}
              show={isTab}
            />
          </div>
          {isTab ? <div className={styles.mask} onClick={() => setTab(!isTab)} /> : ''}
        </div>
        <div className={styles.wrap_right}>
          {!alertLoading ? (
            <Marquee
              data={alertObj}
              modalInfo={modalInfo}
              modal={AlertModal}
              dataEnum={ALERT_SHOW_ENUM}
              ref={marqueeRef}
              requestObj={{
                type: '/new-control/secondary/system/alert/type',
                info: '/new-control/secondary/info',
                edit: '/new-control/secondary/batch/edit',
                export: '/new-control/secondary/export',
              }}
              buttonPermissions={{
                success: 'CentralizedAlertConfirmed',
                clear: 'CentralizedAlertDelete',
              }}
              isShowDeptSelectList={['ENUM_SUCCESS']}
            />
          ) : (
            <div className={styles.alertSpin}>
              <Spin />
            </div>
          )}
        </div>
      </div>
    );
  },
);

export default connect(
  ({ centralized }) => ({
    deptNum: centralized?.deptNum,
  }),
  null,
  null,
  { forwardRef: true },
)(Index);

SwitchTab.propTypes = {
  tabs: PropTypes.array,
  show: PropTypes.bool,
  pageOperate: PropTypes.string,
  handelTabView: PropTypes.func,
};
Index.propTypes = {
  tabs: PropTypes.array,
  dataList: PropTypes.array,
  deptNum: PropTypes.string,
  stationInfo: PropTypes.object,
  switchStatus: PropTypes.bool,
  handelTabView: PropTypes.func,
  onChangeStation: PropTypes.func,
  pageOperate: PropTypes.string,
  setDeptNumAndId: PropTypes.func,
};
