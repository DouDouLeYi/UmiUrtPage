import { pVStatisticsQuery } from '@/services/pVStatisticsQuery';
import { useEffect, useMemo } from 'react';
import FilterSlider from './FilterSlider';
import PVPanel from './PVPanel';
import { HttpCode } from '#/utils/contacts';
import { useTRState, useStaticState } from '#/utils/trHooks';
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
import shujuleixing from '@/assets/img/pVStatisticsQuery/shujuleixing.png';
import shujuleixingSelected from '@/assets/img/pVStatisticsQuery/shujuleixingSelected.png';
import { Spin, ConfigProvider } from 'antd';
import { debounce } from 'lodash';
import zhCN from 'antd/es/locale/zh_CN';
import styles from './index.less';

function PVStatisticsQuery(props) {
  const { menuCode } = props;
  if (!menuCode) return;
  const staticState = useStaticState({
    initFilterData: {
      PVDataStatisticsQuery: {
        summary: 'jituan',
        dataType: 'totalTime',
        startTime: moment(),
        endTime: moment().add(1, 'hours'),
      },
      PVHistoricalDataQuery: {
        dataType: 'realTime',
        dataTypeDesc: '实时',
        dateType: 'totalTime',
        dateTypeDesc: '1小时',
        startTime: moment(),
        endTime: moment().add(1, 'hours'),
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
            showCollapsed: true,
          },
          {
            text: '汇总对象',
            type: 'select',
            sourceTag: 'summary', // 对象映射属性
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
            sourceTag: 'dataType',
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
            s_icon: deviceTitleSelectedIcon,
            showCollapsed: true,
          },
          {
            type: 'tree',
          },
        ],
      },
      PVHistoricalDataQuery: {
        title: '筛选器',
        array: [
          {
            text: '数据类型',
            type: 'select',
            sourceTag: 'dataType',
            icon: shujuleixing,
            s_icon: shujuleixingSelected,
            showCollapsed: true,
            options: [
              { title: '实时', value: 'realTime' },
              { title: '1分钟', value: '1Minute' },
              { title: '10分钟', value: '10Minute' },
            ],
          },
          {
            type: 'line',
          },
          {
            text: '时间',
            type: 'dataPicker',
            sourceTag: 'dateType',
            icon: time,
            s_icon: timeSelected,
            showCollapsed: true,
            options: [
              { title: '1小时', value: 'totalTime' },
              { title: '3小时', value: 'year' },
              { title: '1天', value: 'month' },
              { title: '3天', value: 'day' },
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
      PVHistoricalDataQuery: [
        { label: '曲线', value: 'curve' },
        { label: '列表', value: 'list', isExport: true },
      ],
    },
  });
  const [state, setState] = useTRState({
    treeData: [],
    loading: false,
    unfold: true,
    queryLoading: false,
    errorMessage: '',
    filterObj: staticState.initFilterData[menuCode] ?? {},
  });
  const onFetchData = async () => {
    setState({
      loading: true,
    });
    const ret = await pVStatisticsQuery({
      ...state.filterObj,
      startTime: moment(state.filterObj.startTime).format('YYYY-MM-DD HH:mm:ss'),
      endTime: moment(state.filterObj.endTime).format('YYYY-MM-DD HH:mm:ss'),
    });
    if (ret?.statusCode === HttpCode.SUCCESS) {
      setState({
        loading: false,
        treeData: ret.dataList,
        errorMessage: '',
      });
    } else {
      setState({
        loading: false,
        errorMessage: ret?.message || '获取数据失败',
      });
    }
  };
  const onChangeFilter = async (filterObj) => {
    setState({
      filterObj: {
        ...state.filterObj,
        ...filterObj,
      },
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

  const onSearch = async () => {
    setState({
      filterObj: { ...state.filterObj, flag: !(state.filterObj.flag ?? true) },
    });
  };

  const onReset = async () => {
    const resetData = staticState.initFilterData[menuCode] ?? {};
    setState({
      filterObj: resetData,
    });
  };

  const onChangeCollapse = (unfold) => {
    setState({ unfold });
  };

  const onSerchDebounce = useMemo(() => debounce(onSearch), []);

  const onResetDebounce = useMemo(() => debounce(onReset), []);

  useEffect(() => {
    onFetchData();
  }, []);

  if (state.loading) return <LoadingRender />;
  if (state.errorMessage) return <ErrorRender message={state.errorMessage} />;
  return (
    <ConfigProvider locale={zhCN}>
      <Spin spinning={state.queryLoading}>
        <div className={styles.container}>
          <FilterSlider
            filterObj={state.filterObj}
            onChangeFilter={onChangeFilter}
            reinforce={staticState.initFilterObj[menuCode] ?? {}}
            onSerchDebounce={onSerchDebounce}
            onResetDebounce={onResetDebounce}
            onChangeCollapse={onChangeCollapse}
          />
          <PVPanel
            menuCode={menuCode}
            filterObj={state.filterObj}
            unfold={state.unfold}
            startQueryLoading={startQueryLoading}
            endQueryLoading={endQueryLoading}
            options={staticState.options?.[menuCode]}
          />
        </div>
      </Spin>
    </ConfigProvider>
  );
}

export default connect(({ global }) => ({
  menuCode: global?.configure?.menuCode,
}))(PVStatisticsQuery);
