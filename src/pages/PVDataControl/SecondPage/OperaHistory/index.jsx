import React, { useEffect } from 'react';
import styles from './index.less';
import { Empty, Table, Spin, DatePicker } from 'antd';
import { getColumnsFun, TIME_ENUM } from '@/pages/PVDataControl/SecondPage/OperaHistory/helper';
import { useStaticState, useTRState } from '#/utils/trHooks';
import { HttpCode } from '#/utils/contacts';
import { getDeviceData } from '@/services/pVStatisticsQuery';
import { ImageRes } from '@/assets/img/control';
import moment from 'moment';

const { RangePicker } = DatePicker;
const OperaHistory = (props = {}) => {
  const staticState = useStaticState({
    resizeTimer: null,
    pickerOpen: false,
    isPickerChange: false,
    pickerList: [],
    resizeObserver: null,
  });
  const [state, setState] = useTRState({
    dataList: [],
    clientHeight: document.documentElement.clientHeight,
    loading: true,
    contentLoading: false,
    errMsg: '',
    filterData: { startTime: moment().subtract(1, 'hours'), endTime: moment(), code: '1hours' },
  });

  const onResize = () => {
    if (staticState.resizeTimer) {
      clearTimeout(staticState.resizeTimer);
      staticState.resizeTimer = null;
    }
    staticState.resizeTimer = setTimeout(() => {
      setState({
        clientHeight: document.documentElement.clientHeight,
      });
      clearTimeout(staticState.resizeTimer);
      staticState.resizeTimer = null;
    }, 500);
  };

  const onFetch = async () => {
    const params = {};
    const res = await getDeviceData('G0001' || params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({
        loading: false,
        contentLoading: false,
        dataList: [
          {
            assetName: '电气',
            desc: 'asdfasdfasdfasdfasdfasdfasdfasdfasdfasdfas',
            type: 'asdfasfasdfas',
            time: '2022-12-12 23:23:23',
            p: '牛牛牛',
            id: 1,
          },
          { assetName: 1, id: 2 },
          { assetName: 1, id: 3 },
          { assetName: 1, id: 4 },
          { assetName: 1, id: 5 },
          { assetName: 1, id: 6 },
          { assetName: 1, id: 7 },
          { assetName: 1, id: 8 },
          { assetName: 1, id: 9 },
          { assetName: 1, id: 10 },
          { assetName: 1, id: 11 },
          { assetName: 1, id: 12 },
          { assetName: 1, id: 13 },
        ],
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
    const dom = document.querySelector('#opera');
    staticState.resizeObserver = new ResizeObserver(onResize);
    staticState.resizeObserver.observe(dom);
    return () => {
      staticState.resizeObserver.unobserve(dom);
      staticState.resizeObserver = null;
    };
  }, []);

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
          scroll={{ x: 'max-content', y: state.clientHeight - 385 }}
          scrollToFirstRowOnChange={true}
          loading={state.contentLoading}
          pagination={{
            defaultPageSize: 20,
            size: 'small',
            showSizeChanger: true,
            showQuickJumper: true,
          }}
        />
      </div>
    );
  };

  return (
    <div className={styles.opera} id={'opera'}>
      {renderHeader()}
      {renderContent()}
    </div>
  );
};
export default OperaHistory;
