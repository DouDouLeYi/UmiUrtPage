import React, { useEffect, Fragment, memo, useState } from 'react';
import { useReactive, useMap } from 'ahooks';
import PropTypes from 'prop-types';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import { clearMqtt } from '@/pages/helper';
import JKRowList from '@/components/JKRowList';
import _ from 'lodash';
import { connect } from 'dva';
import styles from './style.less';

function OperatingIndex({ data }) {
  const state = useReactive({
    codeArr: [],
    dataList: [],
  });

  const [mapObj, setMapObj] = useState(new window.Map()); //以设备值code为key值，存储所有设备值总和
  const [originalObj] = useMap(); //存储 初始化 的运行指标
  const prefix = 'sideOperatingIndex',
    MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_OPERATING_INDEX];

  useEffect(() => {
    let codeTotal = {}; //所有设备值总和
    _.forEach(data, item => {
      let codeObj = {}; //以code为key值存储对象
      _.forEach(item.dataList, _item => {
        codeObj[_item?.code] = { ..._item };
        if (_item?.code in codeTotal) {
          codeTotal[_item?.code] = String(
            codeTotal[_item?.code] * 1 + (_item.val * 1).toFixed(2) * 1,
          );
        } else {
          mapObj.set(_item.code, { ..._item });
          codeTotal[_item?.code] = String((_item.val * 1).toFixed(2) * 1);
        }
      });
      originalObj.set(item?.deptNum, codeObj);
    });
    _.forIn(codeTotal, (val, index) => {
      state.codeArr.push(index);
      mapObj.set(index, { ...mapObj.get(index), val });
    });

    setMapObj(new window.Map([...mapObj]));

    // monitorMqtt()
    return () => {
      clearMqtt(MQTT_LIST, prefix);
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
            return (
              <Fragment key={index}>
                <JKRowList
                  data={rowData}
                  rowKey={index}
                  style={{ rightColor: '#6CF9F9', bgColro: 'rgba(50, 62, 86, 0.5)' }}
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
