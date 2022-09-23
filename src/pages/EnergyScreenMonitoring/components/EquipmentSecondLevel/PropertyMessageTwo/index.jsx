/*
 * @Description: 二级页面 - 资产信息
 * @Autor: zhangzhihao
 * @Date: 2022-03-29 13:33:15
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-09-22 17:13:47
 */
import React, { useEffect } from 'react';
import { useReactive } from 'ahooks';
import { URL_REQUEST_ENUM } from '@/pages/helper';
import { getSecondaryInformation, getStationINFO } from '@/services/monitoring';
import MessageList from '@/components/List/MessageList';
import { WIDGET_ENUM } from '@/pages/PhotovoltaicPV/Side/helper';
import { HttpCode } from '#/utils/contacts';
import PropTypes from 'prop-types';
import { connect } from 'dva';
import _ from 'lodash';
import styles from './style.less';
import { getDvaApp } from 'umi';
import { DEVICE_MODEL_MODULAR_CODE } from '../helper';

function PropertyMessageTwo(props) {
  const menuCode = getDvaApp()?._store?.getState()?.global?.configure?.menuCode ?? '';
  const { firstEquipment, equipmentData, tabType } = props;
  const state = useReactive({
    dataList: [],
    loading: false,
    errorMsg: '',
  });

  const request = async (obj) => {
    state.loading = true;
    const { assetNum, assetType, thirdclass } = obj;
    //二级页设备资产信息
    const modularCode = assetType
      ? DEVICE_MODEL_MODULAR_CODE?.[thirdclass]?.assets ?? ''
      : 'E1311secondPageAssetMessage';
    if (!modularCode) {
      state.dataList = [];
      state.loading = false;
      return;
    }
    const res = await getStationINFO({
      modularCode, //二级页设备资产信息
      assetNumList: [assetNum],
      deptNumList: [],
      menuCode,
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      const { deptDataList = [] } = res?.dataList?.[0] ?? {};
      const _arr = _.reduce(
        deptDataList,
        (arr, { name, value }) => {
          arr.push({ name, val: value });
          return arr;
        },
        [],
      );
      state.dataList = _arr;
    } else {
      state.errorMsg = response?.message || '';
    }
    state.loading = false;
    //   const response = await getSecondaryInformation(URL_REQUEST_ENUM.ENERGYSTORAGE, {
    //     assetNum,
    //     dataPositionEnum: 'SECONDARY_PAGE',
    //     systemType: assetType,
    //   });

    //   if (response && response.statusCode === HttpCode.SUCCESS) {
    //     const { modelInfo = [], assetInfo = [] } = response.data;
    //     const _arr = _.reduce(
    //       modelInfo,
    //       (arr, { name, key }) => {
    //         arr.push({ name, val: assetInfo[key] });
    //         return arr;
    //       },
    //       [],
    //     );
    //     state.dataList = _arr;
    //   } else {
    //     state.errorMsg = response?.message || '';
    //   }
    //   state.loading = false;
  };

  useEffect(() => {
    if (tabType === WIDGET_ENUM.WIDGET_PROP_MESG) {
      request(Object.keys(equipmentData)?.length ? equipmentData : firstEquipment);
    }
  }, [equipmentData, tabType]);

  return (
    <div className={styles.propertyMessageTwoWrap}>
      <MessageList
        data={state.dataList}
        isLoading={state.loading}
        errorMsg={state.errorMsg}
        leftWidth={70}
        rightWidth={30}
        showDecimals={true}
      />
    </div>
  );
}

PropertyMessageTwo.propTypes = {
  equipmentData: PropTypes.object,
  tabType: PropTypes.string,
  firstEquipment: PropTypes.object,
};

export default connect(({ PhotovoltaicTVMqtt }) => ({
  firstEquipment: PhotovoltaicTVMqtt.firstEquipment, //首页设备选中的数据
}))(PropertyMessageTwo);
