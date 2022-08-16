import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import { Empty, Table, Spin, DatePicker } from 'antd';
import { getColumnsFun, TIME_ENUM } from '@/pages/PVDataControl/SecondPage/OperaHistory/helper';
import { useStaticState, useTRState } from '#/utils/trHooks';
import { HttpCode } from '#/utils/contacts';
import { listRecords } from '@/services/PVDataControl';
import { ImageRes } from '@/assets/img/control';
import moment from 'moment';
import { useSize } from 'ahooks';

const { RangePicker } = DatePicker;
const OperaHistory = (props = {}) => {
  const OperaHRef = useRef(null),
    size = useSize(OperaHRef);
  const staticState = useStaticState({
    pickerOpen: false,
    isPickerChange: false,
    pickerList: [],
  });
  const [state, setState] = useTRState({
    dataList: [],
    loading: true,
    contentLoading: false,
    errMsg: '',
    filterData: { startTime: moment().subtract(1, 'hours'), endTime: moment(), code: '1hours' },
    currentPage: 1,
    size: 20,
    total: 0,
  });

  const onFetch = async (page, pageSize) => {
    const params = {
      beginTime: state.filterData.startTime.valueOf(),
      currentPage: page || state.currentPage,
      deptNumList: props?.deptNumList || [],
      endTime: state.filterData.endTime.valueOf(),
      size: pageSize || state.size,
      menuCode: props.menuCode || '',
    };
    const res = await listRecords(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({
        loading: false,
        contentLoading: false,
        dataList: res?.assetRecordList || [],
        total: res?.total || 0,
      });
    } else {
      setState({
        loading: false,
        contentLoading: false,
        errMsg: res?.message ?? '获取数据失败',
      });
    }
  };

  const upDate = (obj = {}) => {
    if (state.loading || state.contentLoading || obj?.code === state.filterData?.code) return;
    let filterData = _.cloneDeep(state.filterData);
    filterData.code = obj.code;
    filterData.endTime = moment();
    filterData.startTime = moment().subtract(obj.val, obj.type);
    setState({
      contentLoading: true,
      loading: !state.dataList?.length,
      errMsg: '',
      filterData,
    });
  };

  const onChange = (a) => {
    if (state.loading || state.contentLoading) return;
    staticState.isPickerChange = true;
    staticState.pickerList = a;
  };

  const onOpenChange = (bool) => {
    staticState.pickerOpen = bool;
    if (staticState?.isPickerChange) {
      let filterData = _.cloneDeep(state.filterData);
      filterData.code = '';
      filterData.startTime = staticState.pickerList[0];
      filterData.endTime = staticState.pickerList[1];
      staticState.isPickerChange = false;
      staticState.pickerList = [];
      setState({
        contentLoading: true,
        loading: !state.dataList?.length,
        errMsg: '',
        filterData,
      });
    }
  };

  useEffect(() => {
    onFetch();
  }, [state.filterData]);

  const renderHeader = () => {
    return (
      <div className={styles.opera_header}>
        <div className={styles.opera_header_select}>
          {TIME_ENUM.map((t) => {
            return (
              <div
                className={`${styles.ohs_slide} ${
                  state.filterData?.code === t.code ? styles.ohs_slideact : ''
                }`}
                key={t.code}
                onClick={() => upDate(t)}
              >
                {t.desc || ''}
              </div>
            );
          })}
        </div>
        <RangePicker
          className={styles.opera_header_picker}
          value={[state.filterData.startTime, state.filterData.endTime]}
          showTime={{ format: 'HH:mm' }}
          format="YYYY-MM-DD HH:mm"
          allowClear={false}
          onOpenChange={onOpenChange}
          onChange={onChange}
        />
      </div>
    );
  };

  const renderContent = () => {
    if (state.loading) return <Spin />;
    if (state.errMsg?.length || !state.dataList?.length)
      return (
        <Empty
          imageStyle={{ height: '80px', marginTop: '100px' }}
          image={ImageRes.work_empty}
          description={state.errMsg ? state.errMsg : '暂无数据'}
        />
      );
    return (
      <div className={styles.opera_content}>
        <Table
          rowKey="id"
          className={styles.opera_content_table}
          columns={getColumnsFun({ menuCode: props?.menuCode ?? '' })}
          dataSource={state.dataList}
          scroll={{
            x: 'max-content',
            y: (size?.height || document.documentElement?.clientHeight) - 265,
          }}
          scrollToFirstRowOnChange={true}
          loading={state.contentLoading}
          pagination={{
            defaultPageSize: state.size,
            current: state.currentPage,
            size: 'small',
            showSizeChanger: true,
            showQuickJumper: true,
            total: state.total,
            onChange: (page, pageSize) => {
              setState({
                currentPage: page,
                size: pageSize,
                contentLoading: true,
              });
              onFetch(page, pageSize);
            },
          }}
        />
      </div>
    );
  };

  return (
    <div className={styles.opera} ref={OperaHRef}>
      {renderHeader()}
      {renderContent()}
    </div>
  );
};
export default OperaHistory;
