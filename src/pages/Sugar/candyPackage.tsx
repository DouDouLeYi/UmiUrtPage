import { useContext, useEffect, useState, Suspense, lazy, useMemo } from 'react';
import { Container, RightConfig } from '@/pages/Sugar/candy';
import styles from './index.less';
import { ConfigContext } from '@/pages/Sugar/helper';
import CandyHeader from './candy/components/Header/candyHeader';
import type { IPageProps } from './helper';
import { PAGE_TYPE, OPERATION_TYPE } from './helper';
export const HeaderHeight = '40px';
const LeftConfig = lazy(() => import('@/pages/Sugar/candy/components/leftConfig'));
import { getDvaApp } from 'umi';
import SugarHoc from '@/pages/Sugar/SugarHoc';
import { saveFileTempData } from './helper';

function CandyPackage(_props: IPageProps) {
  const [operationType, setOperationType] = useState<OPERATION_TYPE>();
  const config = useContext(ConfigContext);
  config.setContext('edit');
  const [__, setForce] = useState(0);
  useMemo(() => {
    config.onForceUpdate = () => {
      setForce((v) => v + 1);
    };
  }, [config]);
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
      saveFileTempData(undefined);
    };
  }, []);
  const _onBeforeunload = (e) => {
    const confirmationMessage = '当前工作将不被保存，继续执行此操作？';
    (e || window.event).returnValue = confirmationMessage;
    return confirmationMessage;
  };
  if (!operationType) return null;
  return (
    <div className={styles.container}>
      <CandyHeader HeaderHeight={HeaderHeight} config={config} operationType={operationType} />
      <div className={styles.container_diagram} style={{ height: `calc(100vh - ${HeaderHeight})` }}>
        <Suspense fallback={null}>
          <LeftConfig operationType={operationType} config={config} state={undefined} />
        </Suspense>
        <Container
          config={config}
          context={PAGE_TYPE.EDIT}
          previewContainerStyle={{ width: '100%' }}
          editContainerStyle={{ width: `calc(100% - 500px)` }}
          otherTopologyOpts={{ disableScale: true, keydown: -1 }}
          operationType={operationType}
        />
        <RightConfig config={config} operationType={operationType} />
      </div>
    </div>
  );
}
export default SugarHoc(CandyPackage);
