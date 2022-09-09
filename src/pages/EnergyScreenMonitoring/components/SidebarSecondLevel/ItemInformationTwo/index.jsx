import React, { useEffect, memo } from 'react';
import { useReactive } from 'ahooks';
import { HttpCode } from '#/utils/contacts';
import MessageList from '@/components/List/MessageList';
import { URL_REQUEST_ENUM } from '@/pages/helper';
import { getStationSide } from '@/services/monitoring';
import _ from 'lodash';
import { connect } from 'dva';
import styles from './style.less';
import { getDvaApp } from 'umi';

function ItemInformationTwo({ checkDeptList, disPlay }) {
  const menuCode = getDvaApp()?._store?.getState()?.global?.configure?.menuCode ?? '';
  const state = useReactive({
    dataList: [],
    errorMsg: '',
  });

  const request = async () => {
    state.loading = true;
    const response = await getStationSide(URL_REQUEST_ENUM.ENERGYSTORAGE, {
      deptNums: checkDeptList,
      dataPositionEnum: 'FIRST_PAGE',
      disPlay: disPlay === 'all' ? 1 : '',
      menuCode,
    });
    if (response?.statusCode === HttpCode.SUCCESS) {
      const { modelInfo = [], assetInfo = {} } = response.itemInformation;
      const _arr = _.reduce(
        modelInfo,
        (arr, { name, key }) => {
          arr.push({
            name,
            val: assetInfo[key],
          });
          return arr;
        },
        [],
      );
      state.dataList = _arr;
    } else {
      state.errorMsg = response?.message || '暂无数据';
    }
    state.loading = false;
  };

  useEffect(() => {
    request();
  }, []);

  return (
    <div className={styles.ItemInformationTwo}>
      <MessageList
        data={state.dataList}
        isLoading={state.loading}
        errorMsg={state.errorMsg}
        leftWidth={70}
        rightWidth={30}
      />
    </div>
  );
}

export default connect(({ PhotovoltaicTV }) => ({
  checkDeptList: PhotovoltaicTV?.checkDeptList || [], //选中的场
  disPlay: PhotovoltaicTV?.disPlay || '',
}))(memo(ItemInformationTwo, () => true));
