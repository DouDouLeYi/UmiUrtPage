import React, { useEffect, Fragment, memo, useState } from 'react';
import { useReactive, useMap } from 'ahooks';
import PropTypes from 'prop-types';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/EnergyScreenMonitoring/helper';
import { clearMqtt, clientMqtt } from '@/pages/helper';
import JKRowList from '@/components/JKRowList';
import _ from 'lodash';
import { connect } from 'dva';
import styles from './style.less';
import { useStaticState } from '#/utils/trHooks';
import {
  numAdd,
  onFourReserved,
} from '@/pages/EnergyScreenMonitoring/components/SidebarSecondLevel/PowerCurveTwo/helper';

function OperatingIndex({ data, checkDeptList }) {
  const state = useReactive({
    codeArr: [],
    dataList: [],
  });
  const staticData = useStaticState({
    prefix: 'OperationalIndicatorsCode',
    mqttList: [],
  });
  const [mapObj, setMapObj] = useState(new window.Map()); //以设备值code为key值，存储所有设备值总和
  const [originalObj] = useMap(); //存储 初始化 的运行指标

  const setMqtt = (mqttData) => {
    _.forEach(mqttData, (_item) => {
      const { deptNum = '', label = '' } = _item;
      if (checkDeptList.includes(deptNum)) {
        //先判断是否在当前场站
        const oldObj = originalObj.get(deptNum); //获取mqtt推送的这个场站之前的数据
        let allCode = mapObj.get(label)?.val * 1; //获取这个code总值
        const oldValue = oldObj?.[label]?.val || 0, //推过来这个code的旧值
          newValue = _item?.value; //推过来这个code的新值
        originalObj.set(deptNum, {
          ...oldObj,
          [label]: { ...(originalObj.get(deptNum)?.[label] || {}), val: newValue },
        }); //更新 初始化 的运行指标
        allCode = allCode - oldValue * 1 + newValue * 1; //减去旧值加上新值
        mapObj.set(label, { ...mapObj.get(label), val: onFourReserved(allCode) });
      }
    });
    setMapObj(new window.Map([...mapObj]));
  };

  const monitorMqtt = () => {
    const mqttStaticObj = {
      side: 'web',
      mqttType: 'common',
    };
    checkDeptList?.forEach((c) => {
      staticData.mqttList.push({
        ...mqttStaticObj,
        value: '/assetMessage',
        deptNum: c,
        key: `${c}operaDeptMessage`,
      });
    });
    clientMqtt({ list: staticData.mqttList, callBack: setMqtt, prefix: staticData.prefix });
  };

  useEffect(() => {
    let codeTotal = {}; //所有设备值总和
    _.forEach(data, (item) => {
      let codeObj = {}; //以code为key值存储对象
      _.forEach(item.dataList, (_item) => {
        codeObj[_item?.code] = { ..._item };
        if (_item?.code in codeTotal) {
          codeTotal[_item?.code] = numAdd(codeTotal[_item?.code], _item.val);
          // String(
          //   codeTotal[_item?.code] * 1 + (_item.val * 1).toFixed(2) * 1,
          // );
        } else {
          mapObj.set(_item.code, { ..._item });
          codeTotal[_item?.code] = _item.val; //  String((_item.val * 1).toFixed(2) * 1);
        }
      });
      originalObj.set(item?.deptNum, codeObj);
    });
    _.forIn(codeTotal, (val, index) => {
      state.codeArr.push(index);
      mapObj.set(index, { ...mapObj.get(index), val });
    });
    setMapObj(new window.Map([...mapObj]));
    monitorMqtt();
    return () => {
      clearMqtt({ list: staticData.mqttList, prefix: staticData.prefix });
      mqttCentre.unsubscribeReconnect(
        `${staticData.prefix}${MQTT_ENUM.ENUM_MAIN_OPERATIONAL.key}Reconnect`,
      );
    };
  }, []);

  return (
    <div className={styles.OperatingIndex}>
      <div>
        {state.codeArr?.length &&
          state.codeArr.map((item, index) => {
            const rowData = mapObj.get(item);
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

OperatingIndex.propTypes = {
  data: PropTypes.array,
  checkDeptList: PropTypes.array,
};

export default connect(({ PhotovoltaicTV }) => ({
  checkDeptList: PhotovoltaicTV?.checkDeptList || [], //选中的场
}))(memo(OperatingIndex, () => true));
