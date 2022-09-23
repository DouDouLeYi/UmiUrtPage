import React, { useEffect, memo, useState } from 'react';
import { useReactive } from 'ahooks';
import PropTypes from 'prop-types';
import _ from 'lodash';
import JKRowList from '@/components/JKRowList';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/EnergyScreenMonitoring/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { connect } from 'dva';
import styles from './style.less';
import { Fragment } from 'react';
import { useStaticState } from '#/utils/trHooks';
const CODE_ENUM = {
  ENUM_STATUS: 'manageStatus', //状态
  ENUM_CHARGESTATUS: 'chargestatus', //状态
  ENUM_CURRENT: 'current', //电流
  ENUM_VOLTAGE: 'voltage', //电压
};
/**
 * @param data //设备侧边栏初始化请求的数据
 * @param equipmentData //选中的设备数据
 * @param checkDeptList //选中的场站数组
 */
function RealTimeData({ data, checkDeptList, equipmentData, dispatch }) {
  const [mapObj, setMapObj] = useState(new window.Map());
  const { assetInfo } = equipmentData;
  const state = useReactive({
    codeArr: ['assetName', 'battary_run'],
    dataList: [],
  });
  const staticData = useStaticState({
    prefix: 'sideRealTime',
    mqttList: [],
  });

  const setMqtt = (mqttData, key, topic = '') => {
    if (topic === 'assetMessage') {
      _.forEach(mqttData, (val) => {
        const { label = '', assetNum = '', value = '', description = '' } = val;
        if (assetNum === assetInfo?.assetNum) {
          //判断是否在选中的场站和选中的设备
          const oldObject = mapObj.get(label);
          mapObj.set(label, { ...oldObject, val: value, desc: description || '' });
        }
      });
    } else {
      mqttData.pushMqttStatusList?.forEach((p) => {
        if (p?.assetNum === equipmentData?.assetInfo?.assetNum) {
          const { value = '', description = '' } = p;
          const oldObject = mapObj.get('assetName');
          mapObj.set('assetName', { ...oldObject, val: value ?? '', desc: description ?? '' });

          //推状态的时候，描述也会改变
          dispatch({
            type: 'PhotovoltaicTVMqtt/onChangeData',
            payload: {
              equipmentStatus: { status: value, desc: description },
            },
          });
        }
      });
    }
    setMapObj(new window.Map([...mapObj]));
  };

  const monitorMqtt = () => {
    //监听mqtt
    const mqttStaticObj = {
      side: 'web',
      mqttType: 'common',
    };
    checkDeptList?.forEach((c) => {
      staticData.mqttList.push({
        ...mqttStaticObj,
        value: '/assetMessage',
        deptNum: c,
        key: `${c}realTimeAssetMessage`,
      });
      staticData.mqttList.push({
        ...mqttStaticObj,
        value: '/manageStatus',
        deptNum: c,
        key: `${c}realTimeManageStatus`,
      });
    });
    clientMqtt({ list: staticData.mqttList, callBack: setMqtt, prefix: staticData.prefix });
  };

  useEffect(() => {
    mapObj.set('assetName', {
      code: 'status',
      name: equipmentData?.assetInfo?.assetName || '',
      val: equipmentData?.assetInfo?.status || '',
      desc: equipmentData?.assetInfo?.statusDesc || '',
    });
    mapObj.set('battary_run', {
      code: 'battary_run',
      name: '充放电状态',
      display: 1,
      dataType: 'double',
      val: equipmentData?.assetInfo?.battary_run || '',
      assetNum: equipmentData?.assetInfo?.assetNum || '',
    });
    monitorMqtt();
    _.forEach(data, (item) => {
      if (item?.code === 'charge_discharge_status') return;
      mapObj.set(item.code, {
        ...item,
        val: item?.val || '',
      });
      state.codeArr.push(item.code);
    });

    return () => {
      clearMqtt({ list: staticData.mqttList, prefix: staticData.prefix });
      mqttCentre.unsubscribeReconnect(
        `${staticData.prefix}${MQTT_ENUM.ENUM_MAIN_ASSET_INFO.key}Reconnect`,
      );
    };
  }, []);
  return (
    <div className={styles.realTimeData}>
      <div>
        {state.codeArr.map((tiem, index) => {
          const rowData = mapObj.get(tiem);
          return (
            <Fragment key={index}>
              <JKRowList
                data={rowData}
                rowKey={index}
                style={{ rightColor: '#6CF9F9', bgColro: 'rgba(50, 62, 86, 0.5)' }}
                showDecimals={true}
              />
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

RealTimeData.propTypes = {
  data: PropTypes.array,
  checkDeptList: PropTypes.array,
  equipmentData: PropTypes.object,
  dispatch: PropTypes.func,
};

export default connect(({ PhotovoltaicTV }) => ({
  checkDeptList: PhotovoltaicTV?.checkDeptList || [], //选中的场
}))(memo(RealTimeData, () => true));
