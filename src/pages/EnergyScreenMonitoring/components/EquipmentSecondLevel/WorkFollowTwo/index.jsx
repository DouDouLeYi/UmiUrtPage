/*
 * @Description: 二级页面 - 故障告警提醒
 * @Autor: zhangzhihao
 * @Date: 2022-03-29 13:33:15
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-09-15 17:49:01
 */
import React, { useEffect, memo, useRef, useState, Fragment } from 'react';
import { Spin, Table } from 'antd';
import { WIDGET_ENUM } from '@/pages/EnergyScreenMonitoring/Side/helper';
import { useReactive } from 'ahooks';
import SelectList from '@/components/SelectList';
import { onOptionDataList } from '@/components/SelectList/helper';
import { getWorkFlow, getAssetWorkTracking } from '@/services/monitoring';
import { HttpCode } from '#/utils/contacts';
import { WEIGHT_ENUM } from '@/pages/helper';
import JKEmpty from '@/components/JKEmpty';
import { ImageRes } from '@/assets/img/control/index';
import PropTypes from 'prop-types';
import Pagination from '@/components/Pagination';
import { TABLE_COLUMNS } from './helper';
import styles from './style.less';

function WorkFollowTwo({ equipmentData, tabType, paramData = {} }) {
  const _selectRef = useRef();
  const state = useReactive({
    errorMsg: '',
    isUnit: false,
    pageSize: 10,
    current: 1,
    selectData: Object.values(paramData)?.length
      ? { ...paramData }
      : { eliminateStatus: 'notEliminated', energyStoragWorkType: 'all' }, //下拉框选中的类型
    dataSource: [], //表格数据
    total: 0,
  });

  // const [displaySelectList] = useState(['EventType', 'SecondaryHeadState', 'time']);
  const [displaySelectList] = useState(['energyStoragWorkType', 'eliminateStatus', 'time']);
  const [headerDataObj, setHeaderDataObj] = useState({});
  const [headerList, setHeaderList] = useState([]);

  const request = async ({
    beginTime = '',
    endTime = '',
    deptNum = '',
    eliminateStatus = 'notEliminated',
    energyStoragWorkType = 'all',
    thirdClass = 'all',
  }) => {
    state.loading = true;
    state.codeArr = [];
    const { assetNum } = equipmentData; //获取设备编码和设备类型
    const res = await getAssetWorkTracking({
      menuCode: 'EnergyStorageMonitor',
      modularCode: 'CommonJobTrackingTwo',
      current: state.current,
      size: state.pageSize,
      beginTime,
      deptNum,
      endTime,
      assetNum,
      assetType: thirdClass,
      eventState: eliminateStatus, //消除eliminate，未消除notEliminated
      eventType: energyStoragWorkType,
    });
    if (res?.statusCode === HttpCode.SUCCESS) {
      const headers = res?.headers ?? [];
      const { array, dataObj } = onOptionDataList(
        headers,
        displaySelectList,
        state.isUnit,
        'SORT_LIST_DATA',
      );
      state.dataSource = [...res?.data] || [];
      setHeaderList([...array]); // 筛选头部数据
      setHeaderDataObj({ ...dataObj });
    } else {
      state.errorMsg = res?.message || '';
    }
    state.loading = false;
    // const response = await getWorkFlow(URL_REQUEST_ENUM.ENERGYSTORAGE, {
    //   assetNum,
    //   assetType,
    //   beginTime,
    //   current: state.current,
    //   deptNum,
    //   endTime,
    //   eventState,
    //   eventType,
    //   size: state.pageSize,
    // });

    // if (response && response.statusCode === HttpCode.SUCCESS) {
    //   const { array, dataObj } = onOptionDataList(
    //     response?.headers,
    //     displaySelectList,
    //     state.isUnit,
    //     false,
    //   );
    //   state.dataSource = [...response?.data] || [];
    //   setHeaderList([...array]);
    //   setHeaderDataObj({ ...dataObj });
    // } else {
    //   state.errorMsg = response?.message || '';
    // }
  };

  useEffect(() => {
    const {
      energyStoragWorkType = 'all',
      eliminateStatus = 'notEliminated',
      thirdClass = 'all',
    } = state.selectData;
    if (tabType === WIDGET_ENUM.WIDGET_WORK_FOLLOW) {
      request({
        beginTime: '',
        endTime: '',
        deptNum: '',
        energyStoragWorkType,
        eliminateStatus,
        thirdClass,
      });
    }
  }, [equipmentData, tabType]);

  const changeUpdata = (event = {}) => {
    const {
      beginTime = '',
      endTime = '',
      energyStoragWorkType = 'all',
      thirdClass = 'all',
      eliminateStatus = 'notEliminated',
    } = event;
    state.selectData = event;
    request({
      beginTime,
      endTime,
      deptNum: '',
      energyStoragWorkType,
      thirdClass,
      eliminateStatus,
    });
  };

  const paginationChange = (currentPage, pageSize) => {
    if (pageSize !== state.pageSize) {
      state.currentPage = 1;
    } else {
      state.currentPage = currentPage;
    }
    state.pageSize = pageSize;
    const {
      beginTime = '',
      endTime = '',
      energyStoragWorkType = 'all',
      eliminateStatus = 'notEliminated',
      thirdClass = 'all',
    } = state.selectData;
    request({
      beginTime,
      endTime,
      deptNum: '',
      eliminateStatus,
      thirdClass,
      energyStoragWorkType,
    });
  };

  return (
    <div className={styles.workFollowTwoWrap}>
      {state.loading ? (
        <Spin spinning={state.loading} className={styles.spin_wrap} />
      ) : headerList?.length ? (
        <Fragment>
          <div className={styles.select_wrap}>
            <SelectList
              eventSelectData={state.selectData}
              onSelectChange={changeUpdata}
              headerList={headerList}
              headerDataObj={headerDataObj}
              EquipmentList={[]}
              displaySelectList={displaySelectList}
              ref={_selectRef}
              isUnit={state.isUnit}
            />
          </div>
          <div className={styles.table_wrap}>
            <div className={styles.table_wrap_top}>
              <Table
                rowKey="id"
                columns={TABLE_COLUMNS}
                dataSource={state.dataSource}
                pagination={{
                  pageSize: state.pageSize,
                  current: state.currentPage,
                }}
                locale={{
                  emptyText: () => {
                    return (
                      <JKEmpty
                        isLight={true}
                        isBorder={false}
                        icon={ImageRes.work_empty}
                        description="暂无数据"
                      />
                    );
                  },
                }}
                rowClassName={(record) =>
                  `${styles[WEIGHT_ENUM[record?.alertType]?.code] || styles.SLIGHT} ${
                    styles.table_row
                  }`
                }
                scroll={{ x: 'max-content' }}
              />
            </div>
            <div className={styles.table_wrap_bot}>
              <Pagination
                currentPage={state.currentPage}
                pageSize={state.pageSize}
                total={state.dataSource?.length || 0}
                showQuickJumper={true}
                size="small"
                showSizeChanger={true}
                showSizeText={false}
                paginationChange={(a, b) => paginationChange(a, b)}
              />
            </div>
          </div>
        </Fragment>
      ) : (
        <JKEmpty
          isBorder={false}
          icon={ImageRes[state.errorMsg.length > 0 ? 'system_error' : 'work_empty']}
          description={state.errorMsg.length > 0 ? state.errorMsg : '暂无数据'}
        />
      )}
    </div>
  );
}

WorkFollowTwo.propTypes = {
  equipmentData: PropTypes.object,
  tabType: PropTypes.string,
};

export default memo(WorkFollowTwo);
