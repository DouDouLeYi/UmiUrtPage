import React, { useEffect } from 'react';
import FilterSlider from './FilterSlider';
import PVPanel from './PVPanel';
import { HttpCode } from '#/utils/contacts';
import { useTRState, useStaticState } from '#/utils/trHooks';
import { getDeviceClassify, getTableData } from '@/services/pVStatisticsQuery';
import { ErrorRender, LoadingRender } from '#/base/TMainBasePage';
import moment from 'moment';
import { connect } from 'dva';
import filterheaderIcon from '@/assets/img/pVStatisticsQuery/filterheaderIcon.png';
import filterheaderSelectedIcon from '@/assets/img/pVStatisticsQuery/filterheaderSelectedIcon.png';
import deviceTitleIcon from '@/assets/img/pVStatisticsQuery/deviceTitleIcon.png';
import deviceTitleUnSelectedIcon from '@/assets/img/pVStatisticsQuery/deviceTitleUnSelectedIcon.png';
import deviceTitleSelectedIcon from '@/assets/img/pVStatisticsQuery/deviceTitleSelectedIcon.png';
import time from '@/assets/img/pVStatisticsQuery/time.png';
import timeSelected from '@/assets/img/pVStatisticsQuery/timeSelected.png';
import { Spin, ConfigProvider } from 'antd';
import { cloneDeep } from 'lodash';
import zhCN from 'antd/es/locale/zh_CN';
import styles from './index.less';
import { clearCache } from './FilterSlider/TreePicker/helper';
import { uuid } from '@/pages/PVStatisticsQuery/helper';
import message from '#/components/Message';
import { mqttCentre } from '#/utils/mqttCentre';

function PVStatisticsQuery(props) {
  const PVPanelRef = React.useRef(null);
  const { menuCode } = props;
  if (!menuCode) return;
  const staticState = useStaticState({
    initFilterData: {
      PVDataStatisticsQuery: {
        summary: 'jituan',
        dateType: 'totalTime',
        startTime: moment().subtract(1, 'hours'),
        endTime: moment(),
        deviceFilter: {},
      },
      HistoryDataQuery: {
        dataType: 'realTime',
        dataTypeDesc: '实时',
        dateType: '1hours',
        dateTypeDesc: '1小时',
        startTime: moment().subtract(1, 'hours'),
        endTime: moment(),
        deviceFilter: {},
      },
    },
    initFilterObj: {
      PVDataStatisticsQuery: {
        title: '筛选器',
        array: [
          {
            text: '汇总选项',
            type: 'title',
            icon: filterheaderIcon,
            s_icon: filterheaderSelectedIcon,
          },
          {
            text: '汇总对象',
            type: 'select',
            sourceTag: 'summary', // 对象映射属性
            showCollapsed: true,
            icon: filterheaderIcon,
            s_icon: filterheaderSelectedIcon,
            options: [
              { title: '集团', value: 'jituan' },
              { title: '区域', value: 'quyu' },
              { title: '电场', value: 'dianchang' },
              { title: '期', value: 'qi' },
              { title: '馈线', value: 'kuixian' },
              { title: '设备', value: 'shebei' },
            ],
          },
          {
            text: '汇总时间',
            type: 'dataPicker',
            sourceTag: 'dateType',
            options: [
              { title: '统计时间', value: 'totalTime' },
              { title: '年', value: 'year' },
              { title: '月', value: 'month' },
              { title: '日', value: 'day' },
              { title: '时', value: 'hours' },
            ],
          },
          {
            type: 'line',
          },
          {
            text: '设备及测点',
            type: 'title',
            icon: deviceTitleIcon,
          },
          {
            type: 'tree',
            showCollapsed: true,
            sourceTag: 'deviceFilter',
            s_icon: deviceTitleSelectedIcon,
            un_s_icon: deviceTitleUnSelectedIcon,
          },
        ],
      },
      HistoryDataQuery: {
        title: '筛选器',
        array: [
          {
            text: '时间',
            type: 'dataPicker',
            sourceTag: 'dateType',
            icon: time,
            s_icon: timeSelected,
            showCollapsed: true,
            options: [
              { title: '1小时', value: '1hours', code: 'hours', label: '1' },
              { title: '3小时', value: '3hours', code: 'hours', label: '3' },
              { title: '1天', value: '1day', code: 'day', label: '1' },
              { title: '3天', value: '3day', code: 'day', label: '3' },
            ],
          },
          {
            type: 'line',
          },
          {
            text: '设备及测点',
            type: 'title',
            icon: deviceTitleIcon,
          },
          {
            type: 'tree',
            sourceTag: 'deviceFilter',
            showCollapsed: true,
            s_icon: deviceTitleSelectedIcon,
            un_s_icon: deviceTitleUnSelectedIcon,
          },
        ],
      },
    },
    options: {
      PVDataStatisticsQuery: [{ label: '数据列表', value: 'list' }],
      HistoryDataQuery: [
        { label: '曲线', value: 'curve' },
        { label: '列表', value: 'list', isExport: true },
      ],
    },
  });
  const [state, setState] = useTRState({
    loading: true,
    unfold: true,
    queryLoading: false,
    errorMessage: '',
    configData: {},
    filterObj: cloneDeep(staticState.initFilterData[menuCode]) ?? {},
  });
  let prefix = 'PVStatisticsListData',
    dataList = [],
    dataListCount = 0,
    percent = 0;
  useEffect(() => {
    onFetchConfigData();
    mqttCentre.connect('mosquitto', 'Mosquitto.com', 'wss://aiot.gw-greenenergy.com:8083');
    return () => {
      clearCache();
    };
  }, []);
  const onFetchConfigData = async () => {
    const res = await getDeviceClassify();
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({
        loading: false,
        errorMessage: '',
        configData: {
          classifyList: res.dataList ?? [],
        },
      });
    } else {
      setState({
        loading: false,
        errorMessage: res?.message ?? '获取数据失败',
      });
    }
  };

  const mqttCallBack = (res = []) => {
    let newRes = res?.map((r) => {
      r.value = Math.ceil(r?.value * 1000000) / 1000000;
      return r;
    });
    dataList = [].concat(newRes, dataList);

    percent = Math.floor((dataList?.length / dataListCount) * 100);
    if (dataList?.length === dataListCount || !dataListCount) {
      PVPanelRef?.current?.setDataList(dataList, false);
      PVPanelRef?.current?.ListRef?.current?.setLoading?.(false, '');
      PVPanelRef?.current?.EchartsRef?.current?.setLoading?.(false, '', dataList);
      return;
    }
    PVPanelRef?.current?.setPercent(percent);
    PVPanelRef?.current?.EchartsRef?.current?.setPercent?.(percent);
    PVPanelRef?.current?.ListRef?.current?.setPercent?.(percent);
  };

  const getListData = async (params = {}) => {
    mqttCentre.subscribe(prefix, params.topic, mqttCallBack);
    const ret = await getTableData({ ...params });
    if (ret?.statusCode === HttpCode.SUCCESS) {
      dataListCount = ret.count || 0;
    } else {
      PVPanelRef?.current?.setDataList(dataList, false, ret?.message || '获取数据失败');
      PVPanelRef?.current?.EchartsRef?.current?.setLoading?.(false, ret?.message || '获取数据失败');
      PVPanelRef?.current?.ListRef?.current?.setLoading?.(false, ret?.message || '获取数据失败');
    }
  };

  const setFilterData = (filterObj = {}) => {
    setState({
      filterObj: {
        ...state.filterObj,
        ...filterObj,
      },
    });
  };
  const onChangeFilter = async (filterObj, id) => {
    if (!filterObj?.deviceFilter[id]?.selectedKeys?.length) {
      message.info('请选择设备');
      return;
    }
    if (!filterObj?.deviceFilter[id]?.selectedPointKeys?.length) {
      message.info('请选择测点');
      return;
    }
    setState({
      filterObj: {
        ...state.filterObj,
        ...filterObj,
      },
    });
    mqttCentre.unsubscribe(prefix);
    dataList = [];
    dataListCount = 0;
    percent = 0;

    PVPanelRef?.current?.setPercent(0);
    PVPanelRef?.current?.setDataList([], true);
    PVPanelRef?.current?.EchartsRef?.current?.setPercent?.(0);
    PVPanelRef?.current?.ListRef?.current?.setPercent?.(0);
    PVPanelRef?.current?.EchartsRef?.current?.setLoading?.(true);
    PVPanelRef?.current?.ListRef?.current?.setLoading?.(true);

    getListData({
      deviceNum: filterObj?.deviceFilter[id]?.selectedKeys || [],
      label: Object.keys(filterObj?.deviceFilter[id]?.selectedPointKeysPointObj || {}),
      startTime: filterObj?.startTime.valueOf(),
      endTime: filterObj?.endTime.valueOf(),
      topic: uuid(32),
    });
  };

  const startQueryLoading = () => {
    setState({
      queryLoading: true,
    });
  };

  const endQueryLoading = () => {
    setState({
      queryLoading: false,
    });
  };

  const onChangeCollapse = (unfold) => {
    setState({ unfold });
  };

  if (state.loading) return <LoadingRender />;
  if (state.errorMessage) return <ErrorRender message={state.errorMessage} />;
  return (
    <ConfigProvider locale={zhCN}>
      <Spin spinning={state.queryLoading}>
        <div className={styles.container}>
          <FilterSlider
            initFilterData={staticState.initFilterData[menuCode] ?? {}}
            configData={state.configData}
            filterObj={state.filterObj}
            onChangeFilter={onChangeFilter}
            setFilterData={setFilterData}
            reinforce={staticState.initFilterObj[menuCode] ?? {}}
            onChangeCollapse={onChangeCollapse}
          />
          <PVPanel
            menuCode={menuCode}
            filterObj={state.filterObj}
            unfold={state.unfold}
            startQueryLoading={startQueryLoading}
            endQueryLoading={endQueryLoading}
            options={staticState.options?.[menuCode]}
            ref={PVPanelRef}
          />
        </div>
      </Spin>
    </ConfigProvider>
  );
}

export default connect(({ global }) => ({
  menuCode: global?.configure?.menuCode,
}))(PVStatisticsQuery);
