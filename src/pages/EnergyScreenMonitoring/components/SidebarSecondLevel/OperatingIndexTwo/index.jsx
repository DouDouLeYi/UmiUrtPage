/*
 * @Description: 运行指标
 * @Autor: zhangzhihao
 * @Date: 2022-03-29 13:33:15
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-09-28 11:00:52
 */
import React, { useEffect, memo, useState } from 'react';
import { useReactive, useMap } from 'ahooks';
import { Spin } from 'antd';
import { URL_REQUEST_ENUM } from '@/pages/helper';
import { getStationSide } from '@/services/monitoring';
import { ImageRes } from '@/assets/img/control/index';
import { HttpCode } from '#/utils/contacts';
import JKRowList from '@/components/JKRowList';
import JKEmpty from '@/components/JKEmpty';
import { mqttCentre } from '#/utils/mqttCentre';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { MQTT_ENUM } from '@/pages/EnergyScreenMonitoring/helper';
import _ from 'lodash';
import { connect } from 'dva';
import styles from './style.less';
import { getDvaApp } from 'umi';
import {
  numAdd,
  onFourReserved,
} from '@/pages/EnergyScreenMonitoring/components/SidebarSecondLevel/PowerCurveTwo/helper';

function OperatingIndexTwo({ checkDeptList }) {
  /**
   * @param codeArr //以id为key值存储的数组
   * @param countUnits //单位val总值
   * @param prTotal //pr总数量
   * @param prTendencyTotal //pr趋势数组总和
   *
   */
  const menuCode = getDvaApp()?._store?.getState()?.global?.configure?.menuCode ?? '';
  const state = useReactive({
    codeArr: [],
    loading: true,
    errorMsg: '',
  });

  const prefix = 'secondOperatingIndexTwo',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_OPERATIONAL];
  const [mapObj, setMapObj] = useState(new window.Map()); //以设备值code为key值，存储所有设备值总和
  const [originalObj] = useMap(); //存储 初始化 的运行指标

  const request = async () => {
    state.loading = true;
    const response = await getStationSide(URL_REQUEST_ENUM.ENERGYSTORAGE, {
      deptNums: checkDeptList,
      dataPositionEnum: 'SECONDARY_PAGE',
      menuCode,
    });
    if (response?.statusCode === HttpCode.SUCCESS) {
      let codeTotal = {}; //所有设备值总和
      _.forEach(response.deptOperationIndex || [], (item) => {
        let codeObj = {}; //以code为key值存储对象
        _.forEach(item.dataList, (_item) => {
          codeObj[_item?.code] = { ..._item };
          if (codeTotal[_item?.code]) {
            // codeTotal[_item?.code] = String(
            //   codeTotal[_item?.code] * 1 + (_item.val * 1).toFixed(2) * 1,
            // );
            codeTotal[_item?.code] = numAdd(codeTotal[_item?.code], _item.val);
          } else {
            mapObj.set(_item.code, { ..._item });
            codeTotal[_item?.code] = _item.val; // String((_item.val * 1).toFixed(2) * 1);
          }
        });
        originalObj.set(item?.deptNum, codeObj);
      });
      _.forIn(codeTotal, (val, index) => {
        state.codeArr.push(index);
        mapObj.set(index, { ...mapObj.get(index), val });
      });
      setMapObj(new window.Map([...mapObj]));
    } else {
      state.errorMsg = response?.message || '暂无数据';
    }
    state.loading = false;
  };

  const setMqtt = (mqttData) => {
    _.forEach(mqttData, ({ deptNum = '', dataList = [] }) => {
      if (checkDeptList.includes(deptNum)) {
        //先判断是否在当前场站
        const oldObj = originalObj.get(deptNum); //获取mqtt推送的这个场站之前的数据
        _.forEach(dataList, (_item) => {
          const _code = _item?.code; //改变的code
          let allCode = mapObj.get(_code)?.val * 1; //获取这个code总值
          const oldValue = oldObj[_code]?.val; //推过来这个code的旧值
          const newValue = _item?.value; //推过来这个code的新值
          originalObj.set(deptNum, {
            ...oldObj,
            [_code]: { ...originalObj.get(deptNum)[_code], val: onFourReserved(newValue) },
          }); //更新 初始化 的运行指标
          allCode = allCode - oldValue * 1 + newValue * 1; //减去旧值加上新值
          mapObj.set(_code, { ...mapObj.get(_code), val: onFourReserved(allCode) });
        });
      }
    });
    setMapObj(new window.Map([...mapObj]));
  };

  const monitorMqtt = () => {
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };

  useEffect(() => {
    request();
    monitorMqtt();
    return () => {
      clearMqtt({ list: MQTT_LIST, prefix });
      mqttCentre.unsubscribeReconnect(`${prefix}${MQTT_ENUM.ENUM_MAIN_OPERATIONAL.key}Reconnect`);
    };
  }, []);

  return (
    <div className={styles.operatingIndexTwo}>
      {state.loading ? (
        <Spin spinning={state.loading} className={styles.spinStyle} />
      ) : state.codeArr?.length ? (
        [...state.codeArr].map((item, index) => (
          <JKRowList
            key={index}
            data={mapObj.get(item)}
            style={{ rowHeight: 10, showBorder: true, rightColor: '#6CF9F9' }}
            showDecimals={true}
          />
        ))
      ) : (
        <JKEmpty
          isPadding={false}
          isCenter={true}
          icon={ImageRes[state.errorMsg.length > 0 ? 'system_error' : 'work_empty']}
          description={state.errorMsg.length > 0 ? state.errorMsg : '暂无数据'}
        />
      )}
    </div>
  );
}

export default connect(({ PhotovoltaicTV }) => ({
  deptList: PhotovoltaicTV?.deptList || '', //所有场站
  checkDeptList: PhotovoltaicTV?.checkDeptList || [], //选中的场
}))(memo(OperatingIndexTwo, () => true));
