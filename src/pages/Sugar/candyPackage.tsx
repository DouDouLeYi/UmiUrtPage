import React, { useContext, useEffect, useMemo, useState, useRef, Suspense, lazy } from 'react';
import { Container, RightConfig } from '@/pages/Sugar/candy';
import styles from './index.less';
import { ConfigContext } from '@/pages/Sugar/helper';
import CandyHeader from './candy/components/Header/candyHeader';
import type { IPageProps } from './helper';
import { PAGE_TYPE, OPERATION_TYPE } from './helper';
export const HeaderHeight = '40px';
import { Spin } from 'antd';
const CandyLeftConfig = lazy(() => import('@/pages/Sugar/candy/components/candyLeftConfig'));
import { getDvaApp } from 'umi';
import SugarHoc from '@/pages/Sugar/SugarHoc';

interface RefObject<T> {
  readonly current: T | null;
  readonly feachFolder: () => void;
}

function CandyPackage(props: IPageProps) {
  const [loading, setLoading] = useState(false);
  const [operationType, setOperationType] = useState<OPERATION_TYPE>();
  const config = useContext(ConfigContext);
  const LeftConfigRef = useRef<RefObject<() => void>>();
  config.setContext('edit');
  // 禁用默认右键事件
  useEffect(() => {
    document.oncontextmenu = () => false;
    window.addEventListener('beforeunload', _onBeforeunload);
    const MENU_OBJ = {
      candyUnit: OPERATION_TYPE.UNIT,
      candyPrimitives: OPERATION_TYPE.PRIMITIVES,
    };
    const menuCode = getDvaApp()?._store?.getState()?.global?.configure?.menuCode;
    setOperationType(MENU_OBJ[menuCode]);
    return () => {
      document.oncontextmenu = () => true;
      window.removeEventListener('beforeunload', _onBeforeunload);
    };
  }, []);
  const _onBeforeunload = (e) => {
    const confirmationMessage = '当前工作将不被保存，继续执行此操作？';
    (e || window.event).returnValue = confirmationMessage;
    return confirmationMessage;
  };
  const handleLoading = (flag: boolean = false) => {
    setLoading(flag);
  };
  const hanldeFolder = () => {
    LeftConfigRef?.current?.feachFolder();
  };
  if (!operationType) return null;
  return (
    <Spin spinning={loading}>
      <div className={styles.container}>
        <CandyHeader
          HeaderHeight={HeaderHeight}
          config={config}
          pageState={PAGE_TYPE.EDIT}
          handleLoading={handleLoading}
          hanldeFolder={hanldeFolder}
          operationType={operationType}
        />
        <div
          className={styles.container_diagram}
          style={{ height: `calc(100vh - ${HeaderHeight})` }}
        >
          <Suspense fallback={null}>
            <CandyLeftConfig ref={LeftConfigRef} operationType={operationType} />
          </Suspense>
          <Container
            config={config}
            context={PAGE_TYPE.EDIT}
            previewContainerStyle={{ width: '100%' }}
            editContainerStyle={{ width: `calc(100% - 500px)` }}
            otherTopologyOpts={{ disableScale: true }}
            operationType={operationType}
          />
          <RightConfig config={config} operationType={operationType} />
        </div>
      </div>
    </Spin>
  );
}
export default SugarHoc(CandyPackage);
