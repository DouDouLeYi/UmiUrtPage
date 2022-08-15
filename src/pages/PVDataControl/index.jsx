import React, { useEffect } from 'react';
import styles from './index.less';
import { connect } from 'dva';
import { ErrorRender, LoadingRender } from '#/base/TMainBasePage';
import FilterSidebar from '@/pages/PVDataControl/FilterSidebar';
import Panel from '@/pages/PVDataControl/Panel';
import { useStaticState, useTRState } from '#/utils/trHooks';
import { getDeviceData } from '@/services/PVDataControl';
import { HttpCode } from '#/utils/contacts';
import { menuCodeConfigModal, MQTTCONFIG } from './helper';
import { mqttCentre } from '#/utils/mqttCentre';

const PVDataControl = (props = {}) => {
  const { menuCode = '', buttonPermissions = [], currentUser = {} } = props;
  const { CLIENT_ENV } = process.env;
  const [state, setState] = useTRState({
    loading: true,
    errMsg: '',
    filterObj: {},
    deviceObj: {},
    deviceList: [],
    deviceCanObj: {},
    deviceNumber: 0,
    isChoice: true,
  });
  const staticData = useStaticState({
    initFilterData: {
      HistoryDataQuery: {
        deviceFilter: {},
      },
    },
    filterObj: {},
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
        errMsg: res?.dataList?.length ? '' : '暂无数据',
      });
    } else {
      setState({
        loading: false,
        errMsg: res?.message ?? '获取数据失败',
      });
    }
  };

  const onChangeFilter = (obj = {}) => {
    if (_.isEqual(obj, staticData.filterObj)) return;
    setState({
      filterObj: _.cloneDeep(obj),
    });
    staticData.filterObj = _.cloneDeep(obj);
  };

  const setChoice = (bool) => {
    setState({
      isChoice: bool,
    });
  };

  useEffect(() => {
    mqttCentre.connect('mosquitto', 'Mosquitto.com', MQTTCONFIG[CLIENT_ENV]);
    onInit();
    return () => {
      mqttCentre.end();
    };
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
        deviceNumber={state.deviceNumber}
        deviceObj={state.deviceObj}
        deviceList={state.deviceList}
        deviceCanObj={state.deviceCanObj}
        onChangeFilter={onChangeFilter}
        isChoice={state.isChoice}
        {...(menuCodeConfigModal[menuCode]?.filterSidebar ?? {})}
      />
      <Panel
        filterObj={state.filterObj}
        configData={menuCodeConfigModal[menuCode] ?? {}}
        buttonPermissions={buttonPermissions}
        currentUser={currentUser}
        menuCode={menuCode}
        setChoice={setChoice}
        deptList={Object.values(state.deviceObj)?.filter((d) => d.deptType === 'C1')}
      />
    </div>
  );
};
export default connect(({ global }) => ({
  menuCode: global?.configure?.menuCode,
  buttonPermissions: global?.configure?.buttonPermissions,
  currentUser: global?.configure?.currentUser,
}))(PVDataControl);
