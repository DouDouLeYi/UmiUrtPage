import React, { useEffect, memo, useState } from 'react';
import { useReactive } from 'ahooks';
import PropTypes from 'prop-types';
import _ from 'lodash';
import { ItemRowList, CODE_ENUM } from '@/pages/PhotovoltaicPV/components/ItemRowList';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { connect } from 'dva';
import styles from './style.less';
import { Fragment } from 'react';

/**
 * @param data //设备侧边栏初始化请求的数据
 * @param equipmentData //选中的设备数据
 * @param checkDeptList //选中的场站数组
 */
function RealTimeData({ data, checkDeptList, equipmentData, dispatch }) {
  const [mapObj, setMapObj] = useState(new window.Map());
  const { assetInfo } = equipmentData;
  const state = useReactive({
    codeArr: [],
    dataList: [],
  });

  const prefix = 'sideRealTime',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_DEPT_MESSAGE];

  const setMqtt = (mqttData) => {
    _.forEach(mqttData, ({ deptNum = '', dataList = [] }) => {
      if (checkDeptList.includes(deptNum)) {
        _.forEach(dataList, (val) => {
          const { code = '', assetNum = '', value = '', description = '' } = val;
          if (assetNum === assetInfo?.assetNum) {
            //判断是否在选中的场站和选中的设备
            const oldObject = mapObj.get(code);
            if (code === CODE_ENUM.ENUM_STATUS) {
              //推状态的时候，描述也会改变
              dispatch({
                type: 'PhotovoltaicTVMqtt/onChangeData',
                payload: {
                  equipmentStatus: { status: value, desc: description },
                },
              });
              mapObj.set(code, { ...oldObject, val: value, desc: description });
            } else {
              mapObj.set(code, { ...oldObject, val: value });
            }
          }
        });
      }
    });
    setMapObj(new window.Map([...mapObj]));
  };

  const monitorMqtt = () => {
    //监听mqtt
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };

  useEffect(() => {
    monitorMqtt();
    _.forEach(data, (item) => {
      mapObj.set(item.code, { ...item });
      state.codeArr.push(item.code);
    });

    return () => {
      clearMqtt({ list: MQTT_LIST, prefix });
      mqttCentre.unsubscribeReconnect(`${prefix}${MQTT_ENUM.ENUM_MAIN_DEPT_MESSAGE.key}Reconnect`);
    };
  }, []);

  return (
    <div className={styles.realTimeData}>
      <div>
        {state.codeArr.map((tiem, index) => {
          const rowData = mapObj.get(tiem);
          return (
            <Fragment key={index}>
              <ItemRowList data={rowData} />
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
};

export default connect(({ PhotovoltaicTV }) => ({
  checkDeptList: PhotovoltaicTV?.checkDeptList || [], //选中的场
}))(memo(RealTimeData, () => true));
