import React, { useEffect, memo, useState } from 'react';
import { useReactive, useMap } from 'ahooks';
import { Spin } from 'antd';
import { URL_REQUEST_ENUM } from '@/pages/helper';
import { getStationSide } from '@/services/monitoring';
import { ImageRes } from '@/assets/img/control/index';
import { HttpCode } from '#/utils/contacts';
import JKRowList from '@/components/JKRowList';
import JKEmpty from '@/components/JKEmpty';
import _ from 'lodash';
import { connect } from 'dva';
import styles from './style.less';

function OperatingIndexTwo({ checkDeptList }) {
  /**
   * @param codeArr //以id为key值存储的数组
   * @param countUnits //单位val总值
   * @param prTotal //pr总数量
   * @param prTendencyTotal //pr趋势数组总和
   *
   */

  const state = useReactive({
    codeArr: [],
    loading: true,
    errorMsg: '',
  });

  const [mapObj, setMapObj] = useState(new window.Map()); //以设备值code为key值，存储所有设备值总和
  const [originalObj] = useMap(); //存储 初始化 的运行指标

  const request = async () => {
    state.loading = true;
    const response = await getStationSide(URL_REQUEST_ENUM.ENERGYSTORAGE, {
      deptNums: checkDeptList,
      dataPositionEnum: 'SECONDARY_PAGE',
    });
    if (response?.statusCode === HttpCode.SUCCESS) {
      let codeTotal = {}; //所有设备值总和
      _.forEach(response.deptOperationIndex || [], item => {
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
    } else {
      state.errorMsg = response?.message || '暂无数据';
    }
    state.loading = false;
  };

  useEffect(() => {
    request();
  }, []);

  return (
    <div className={styles.operatingIndexTwo}>
      {state.loading ? (
        <Spin spinning={state.loading} className={styles.spinStyle} />
      ) : state.codeArr?.length ? (
        [...state.codeArr, ...state.codeArr].map((item, index) => (
          <JKRowList
            key={index}
            data={mapObj.get(item)}
            style={{ rowHeight: 10, showBorder: true, rightColor: '#6CF9F9' }}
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
