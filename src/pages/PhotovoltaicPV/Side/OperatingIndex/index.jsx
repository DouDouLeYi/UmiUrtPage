import React, { useEffect, Fragment, memo, useState } from 'react';
import { useReactive, useMap } from 'ahooks';
import PropTypes from 'prop-types';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { ItemRowList } from '@/pages/PhotovoltaicPV/components/ItemRowList';
import _ from 'lodash';
import { connect } from 'dva';
import styles from './style.less';

function OperatingIndex({ data, checkDeptList, deptInfo }) {
  const state = useReactive({
    codeArr: [],
    dataList: [],
    allPrValue: null, //存储Pr总值
  });

  const [mapObj, setMapObj] = useState(new window.Map()); //以设备值code为key值，存储所有设备值总和
  const [originalObj] = useMap(); //存储 初始化 的运行指标
  const prefix = 'sideOperatingIndex',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_OPERATING_INDEX];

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
            [_code]: { ...originalObj.get(deptNum)[_code], val: newValue },
          }); //更新 初始化 的运行指标
          allCode = allCode - oldValue * 1 + newValue * 1; //减去旧值加上新值
          if (_code == 'pr') {
            const _newPr = state.allPrValue - oldValue * 1 + (newValue * 1) / data.length;
            mapObj.set(_code, { ...mapObj.get(_code), val: String(_newPr) });
          }
          mapObj.set(_code, { ...mapObj.get(_code), val: String(allCode) });
        });
      }
    });
    setMapObj(new window.Map([...mapObj]));
  };

  const monitorMqtt = () => {
    clientMqtt({ list: MQTT_LIST, callBack: setMqtt, prefix });
  };
  useEffect(() => {
    let codeTotal = {}; //所有设备值总和
    _.forEach(data, (item) => {
      let codeObj = {}; //以code为key值存储对象
      _.forEach(item.dataList, (_item) => {
        codeObj[_item?.code] = { ..._item };
        if (_item?.code in codeTotal) {
          codeTotal[_item?.code] = String(
            codeTotal[_item?.code] * 1 + (_item.val * 1).toFixed(2) * 1,
          );
          // if (_item.val?.length || _item.code === 'equivalentHour') {
          //   if (_item.code === 'equivalentHour') {//等效利用小时数 = 年发电量/接入容量
          //     const yearDian = (item?.dataList[4].val * 1)
          //     const capacity = (item?.dataList[1].val * 1)
          //     codeTotal[_item?.code] = String(codeTotal[_item?.code] * 1 + (yearDian && capacity) ? (yearDian / capacity) : 0)
          //   } else {
          //     codeTotal[_item?.code] = String(codeTotal[_item?.code] * 1 + _item.val * 1)
          //   }
          // }
        } else {
          mapObj.set(_item.code, { ..._item });
          codeTotal[_item?.code] = String((_item.val * 1).toFixed(2) * 1);
        }
      });
      originalObj.set(item?.deptNum, codeObj);
    });
    _.forIn(codeTotal, (val, index) => {
      state.codeArr.push(index);
      if (index === 'pr') {
        state.allPrValue = val;
        const _length = _.reduce(
          data,
          (sum, item) => {
            //求场站有Pr值的个数
            let _sum = sum;
            _.forEach(item?.dataList || [], (_item) => {
              if (_item?.code === 'pr' && _item?.val) _sum++;
            });
            return _sum;
          },
          0,
        );
        mapObj.set(index, { ...mapObj.get(index), val: String(val / _length) });
      } else {
        mapObj.set(index, { ...mapObj.get(index), val });
      }
    });

    setMapObj(new window.Map([...mapObj]));

    monitorMqtt();
    return () => {
      clearMqtt({ list: MQTT_LIST, prefix });
      mqttCentre.unsubscribeReconnect(
        `${prefix}${MQTT_ENUM.ENUM_MAIN_OPERATING_INDEX.key}Reconnect`,
      );
    };
  }, []);

  return (
    <div className={styles.OperatingIndex}>
      <div>
        {state.codeArr?.length &&
          state.codeArr.map((item, index) => {
            const rowData = mapObj.get(item);
            if (item === 'deptCount' && rowData?.val === '1' && deptInfo?.deptNum) return;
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

OperatingIndex.propTypes = {
  data: PropTypes.array,
  checkDeptList: PropTypes.array,
};

export default connect(({ PhotovoltaicTV }) => ({
  checkDeptList: PhotovoltaicTV?.checkDeptList || [], //选中的场
}))(memo(OperatingIndex, () => true));
