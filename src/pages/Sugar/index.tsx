import React, { useContext, useEffect, useMemo, useState, useRef, Suspense, lazy } from 'react';
import { Container, RightConfig } from '@/pages/Sugar/candy';
import styles from './index.less';
import { ConfigContext } from '@/pages/Sugar/helper';
import SugarHoc from './SugarHoc';
import Header from './candy/components/Header';
import type { IPageProps } from './helper';
import { previewData, savePreviewData, PAGE_TYPE, OPERATION_TYPE } from './helper';
export const HeaderHeight = '40px';
import { Spin } from 'antd';
import emitter from '#/utils/events.js';
const LeftConfig = lazy(() => import('@/pages/Sugar/candy/components/leftConfig'));

interface RefObject<T> {
  readonly current: T | null;
  readonly feachFolder: () => void;
}

function IndexPage(props: IPageProps) {
  const [loading, setLoading] = useState(false);
  const config = useContext(ConfigContext);
  const LeftConfigRef = useRef<RefObject<() => void>>();
  config.setContext('edit');
  const [force, setForce] = useState(0);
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
  const hanldeFolder = () => {
    LeftConfigRef?.current?.feachFolder();
  };

  return (
    <Spin spinning={loading}>
      <div className={styles.container}>
        <Header
          HeaderHeight={HeaderHeight}
          config={config}
          pageState={PAGE_TYPE.EDIT}
          changePageState={changePageState}
          state={props.history.location.state}
          handleLoading={handleLoading}
          hanldeFolder={hanldeFolder}
        />
        <div
          className={styles.container_diagram}
          style={{ height: `calc(100vh - ${HeaderHeight})` }}
        >
          <Suspense fallback={null}>
            <LeftConfig
              // ref={LeftConfigRef}
              operationType={OPERATION_TYPE.DIAGRAM}
              // state={props.history.location.state}
              config={config}
            />
          </Suspense>
          <Container
            config={config}
            context={PAGE_TYPE.EDIT}
            previewContainerStyle={{ width: '100%' }}
            editContainerStyle={{ width: `calc(100% - 500px)` }}
          />
          <RightConfig config={config} state={props.history.location.state} />
        </div>
      </div>
    </Spin>
  );
}
export default SugarHoc(IndexPage);
