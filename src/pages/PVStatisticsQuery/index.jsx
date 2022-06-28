import { pVStatisticsQuery } from '@/services/pVStatisticsQuery';
import { useEffect } from 'react';
import FilterSlider from './FilterSlider';
import PVPanel from './PVPanel';
import { HttpCode } from '#/utils/contacts';
import { useTRState, useStaticState } from '#/utils/trHooks';
import { ErrorRender, LoadingRender } from '#/base/TMainBasePage';
import moment from 'moment';
import styles from './index.less';
import { connect } from 'dva';
import filterheaderIcon from '@/assets/img/pVStatisticsQuery/filterheaderIcon.png';
import filterheaderSelectedIcon from '@/assets/img/pVStatisticsQuery/filterheaderSelectedIcon.png';
import deviceTitleIcon from '@/assets/img/pVStatisticsQuery/deviceTitleIcon.png';
import deviceTitleUnSelectedIcon from '@/assets/img/pVStatisticsQuery/deviceTitleUnSelectedIcon.png';
import deviceTitleSelectedIcon from '@/assets/img/pVStatisticsQuery/deviceTitleSelectedIcon.png';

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
      PVHistoricalDataQuery: {},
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
            isCollapsed: true,
          },
          {
            text: '汇总对象',
            type: 'select',
            sourceTag: 'summary',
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
            isCollapsed: true,
          },
          {
            type: 'tree',
          },
        ],
      },
      PVHistoricalDataQuery: {
        title: '筛选器',
        array: [],
      },
    },
  });
  const [state, setState] = useTRState({
    treeData: [],
    loading: false,
    errorMessage: '',
    filterObj: staticState.initFilterData[menuCode] ?? {},
  });
  useEffect(() => {
    onFetchData();
  }, []);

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
        errorMessage: ret?.message ?? '获取数据失败',
      });
    }
  };
  const onChangeFilter = (filterObj) => {
    setState({
      filterObj: {
        ...state.filterObj,
        ...filterObj,
      },
    });
  };
  if (state.loading) return <LoadingRender />;
  if (state.errorMessage) return <ErrorRender message={state.errorMessage} />;
  return (
    <div className={styles.container}>
      <FilterSlider
        filterObj={state.filterObj}
        reinforce={staticState.initFilterObj[menuCode] ?? {}}
      />
      <PVPanel />
    </div>
  );
}

export default connect(({ global }) => ({
  menuCode: global?.configure?.menuCode,
}))(PVStatisticsQuery);
