import React, { useEffect } from 'react';
import styles from './index.less';
import { connect } from 'dva';
import { ErrorRender, LoadingRender } from '#/base/TMainBasePage';
import FilterSidebar from '@/pages/PVDataControl/FilterSidebar';
import Panel from '@/pages/PVDataControl/Panel';
import { useStaticState, useTRState } from '#/utils/trHooks';
import { getDeviceData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import { menuCodeConfigModal } from './helper';

const PVDataControl = (props = {}) => {
  const { menuCode = '' } = props;
  const [state, setState] = useTRState({
    loading: true,
    errMsg: '',
    filterObj: {},
    deviceObj: {},
    deviceList: [],
    deviceCanObj: {},
    deviceNumber: 0,
  });
  const staticData = useStaticState({
    initFilterData: {
      HistoryDataQuery: {
        deviceFilter: {},
      },
    },
  });

  const onInit = async () => {
    const res = await getDeviceData(menuCodeConfigModal[menuCode]?.id || '');
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({
        deviceObj: res?.dataObj ?? {},
        deviceList: res?.dataList ?? [],
        deviceCanObj: res?.canObj ?? {},
        deviceNumber: Object.values(res?.dataObj || {}).filter((n) => n.assetnum).length ?? 0,
        loading: false,
        errMsg: '',
      });
    } else {
      setState({
        loading: false,
        errMsg: res?.message ?? '获取数据失败',
      });
    }
  };

  const onChangeFilter = (obj = {}) => {
    setState({
      filterObj: _.cloneDeep(obj),
    });
  };

  useEffect(() => {
    onInit();
  }, []);

  if (state.loading) return <LoadingRender />;
  if (state.errMsg?.length) return <ErrorRender message={state.errMsg} />;
  return (
    <div className={styles.pvdc_container}>
      <FilterSidebar
        menuCode={menuCode}
        reinforce={menuCodeConfigModal[menuCode]?.data ?? {}}
        configData={{ classifyList: [{ deviceId: menuCodeConfigModal[menuCode]?.id || '' }] }}
        initFilterData={staticData.initFilterData[menuCode] ?? {}}
        {...(menuCodeConfigModal[menuCode]?.filterSidebar ?? {})}
        deviceNumber={state.deviceNumber}
        deviceObj={state.deviceObj}
        deviceList={state.deviceList}
        deviceCanObj={state.deviceCanObj}
        onChangeFilter={onChangeFilter}
      />
      <Panel filterObj={state.filterObj} configData={menuCodeConfigModal[menuCode] ?? {}} />
    </div>
  );
};
export default connect(({ global }) => ({
  menuCode: global?.configure?.menuCode,
}))(PVDataControl);
