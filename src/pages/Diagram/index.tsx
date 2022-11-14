import { useContext, useEffect, useMemo, useState, Suspense, lazy } from 'react';
import styles from './index.less';
import {
  ConfigContext,
  PAGE_TYPE,
  savePreviewData,
  OPERATION_TYPE,
  previewData,
} from '@/pages/Sugar/helper';
import { Container, RightConfig } from '@/pages/Sugar/candy';
import { Header } from './components/index';
const LeftConfig = lazy(() => import('@/pages/Sugar/candy/components/leftConfig'));
import { history } from 'umi';
import { containerDragResolve, dragEventResolve } from './crossDrag/index';
import emitter from '#/utils/events.js';
import _ from 'lodash';

export const HeaderHeight = '40px';

const Diagram = (props) => {
  const config = useContext(ConfigContext);
  const [__, setForce] = useState(0);
  config.setContext('edit');
  if (_.isEmpty(config.globalStaticData)) {
    config.globalStaticData = { ...(props?.history?.location?.state ?? {}) };
  }
  useMemo(() => {
    config.otherAttribute = {
      lineWidth: 2,
      color: '#6CF9F9',
    };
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
  const changePageState = () => {
    config.onChangeTopologyData();
    savePreviewData(config.onCacheData());
    history.push('/candy/preview', {
      ...config.globalStaticData,
      isLoading: false,
      backUrl: '/wiringDiagram/draw',
    });
  };
  // 禁用默认右键事件
  useEffect(() => {
    window.addEventListener('beforeunload', _onBeforeunload);
    emitter.addListener('onChangeMnue', _onHandleResize);
    return () => {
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
  return (
    <div className={styles.container}>
      <Header
        HeaderHeight={HeaderHeight}
        config={config}
        pageState={PAGE_TYPE.EDIT}
        changePageState={changePageState}
        state={config.globalStaticData}
      />
      <div className={styles.container_diagram} style={{ height: `calc(100vh - ${HeaderHeight})` }}>
        <Suspense fallback={null}>
          <LeftConfig
            operationType={OPERATION_TYPE.CONTROL}
            state={config.globalStaticData}
            config={config}
            dragEventMethod={dragEventResolve}
          />
        </Suspense>
        <Container
          config={config}
          context={PAGE_TYPE.EDIT}
          previewContainerStyle={{ width: '100%' }}
          editContainerStyle={{ width: `calc(100% - 500px)` }}
          operationType={OPERATION_TYPE.CONTROL}
          dragMethod={containerDragResolve}
          otherTopologyOpts={{
            disableAnchor: false,
          }}
        />
        <RightConfig
          config={config}
          state={config.globalStaticData}
          operationType={OPERATION_TYPE.CONTROL}
        />
      </div>
    </div>
  );
};

export default Diagram;
