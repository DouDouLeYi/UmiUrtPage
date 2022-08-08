import { useContext, useEffect, useMemo, useState, Suspense, lazy } from 'react';
import { Container, RightConfig } from '@/pages/Sugar/candy'; //OtherDevices
import styles from './index.less';
import { ConfigContext } from '@/pages/Sugar/helper';
import SugarHoc from './SugarHoc';
import Header from './candy/components/Header';
import type { IPageProps } from './helper';
import { previewData, savePreviewData, PAGE_TYPE, OPERATION_TYPE } from './helper';
export const HeaderHeight = '40px';
import { Spin } from 'antd';
import emitter from '#/utils/events.js';
import _ from 'lodash';
const LeftConfig = lazy(() => import('@/pages/Sugar/candy/components/leftConfig'));

// const { TabPane } = Tabs;

function IndexPage(props: IPageProps) {
  const [loading, setLoading] = useState(false);
  const config = useContext(ConfigContext);
  config.setContext('edit');
  if (_.isEmpty(config.globalStaticData)) {
    config.globalStaticData = { ...(props?.history?.location?.state ?? {}) };
  }
  const [__, setForce] = useState(0);
  useMemo(() => {
    config.onForceUpdate = () => {
      setForce((v) => v + 1);
    };
  }, [config]);
  useEffect(() => {
    if (previewData) {
      config.onInitTopologyData(previewData);
      savePreviewData(undefined);
    }
  }, []);
  // 禁用默认右键事件
  useEffect(() => {
    document.oncontextmenu = () => false;
    window.addEventListener('beforeunload', _onBeforeunload);
    emitter.addListener('onChangeMnue', _onHandleResize);
    return () => {
      document.oncontextmenu = () => true;
      window.removeEventListener('beforeunload', _onBeforeunload);
      emitter.removeListener('onChangeMnue', _onHandleResize);
    };
  }, []);
  const _onBeforeunload = (e) => {
    const confirmationMessage = '当前工作将不被保存，继续执行此操作？';
    (e || window.event).returnValue = confirmationMessage;
    return confirmationMessage;
  };
  const _onHandleResize = () => {
    setTimeout(() => {
      config?.topology?.resize();
    }, 500);
  };
  const changePageState = () => {
    config.onChangeTopologyData();
    savePreviewData(config.onCacheData());
    props.history.push('/candy/preview', {
      ...props?.history?.location?.state,
      isLoading: false,
    });
  };
  const handleLoading = (flag: boolean = false) => {
    setLoading(flag);
  };

  return (
    <Spin spinning={loading}>
      <div className={styles.container}>
        <Header
          HeaderHeight={HeaderHeight}
          config={config}
          pageState={PAGE_TYPE.EDIT}
          changePageState={changePageState}
          state={config.globalStaticData}
          handleLoading={handleLoading}
        />
        <div
          className={styles.container_diagram}
          style={{ height: `calc(100vh - ${HeaderHeight})` }}
        >
          <Suspense fallback={null}>
            <LeftConfig
              operationType={OPERATION_TYPE.DIAGRAM}
              state={config.globalStaticData}
              config={config}
            />
          </Suspense>
          {/* <Tabs defaultActiveKey="1" centered className={styles.suagerTabs} size={'small'}> */}
          {/* <TabPane tab="Tab 1" key="1" forceRender className={styles.suagerTabPane}> */}
          <Container
            config={config}
            context={PAGE_TYPE.EDIT}
            previewContainerStyle={{ width: '100%' }}
            editContainerStyle={{ width: `calc(100% - 500px)` }}
            operationType={OPERATION_TYPE.DIAGRAM}
          />
          {/* </TabPane>
            <TabPane tab="Tab 2" key="2">
              <OtherDevices />
            </TabPane>
          </Tabs> */}
          <RightConfig config={config} state={config.globalStaticData} />
        </div>
      </div>
    </Spin>
  );
}
export default SugarHoc(IndexPage);
