import { useContext, useEffect, useMemo, useState } from 'react';
import { Container } from './candy';
import styles from './index.less';
import { ConfigContext } from '@/pages/Sugar/helper';
import type { IPageProps } from './helper';
import { previewData, PAGE_TYPE, savePreviewData, OPERATION_TYPE } from './helper';
import Header from './candy/components/Header';
import { HeaderHeight } from './index';
import _ from 'lodash';
import { Spin } from 'antd';
import SugarHoc from './SugarHoc';

function PreviewPage(props: IPageProps) {
  const [loading, setLoading] = useState(false);
  const config = useContext(ConfigContext);
  if (_.isEmpty(config.globalStaticData)) {
    config.globalStaticData = { ...(props?.history?.location?.state ?? {}) };
  }
  config.setContext('preview');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [__, setForce] = useState(0);
  useMemo(() => {
    config.onForceUpdate = () => {
      setForce((v) => v + 1);
    };
  }, [config]);
  useEffect(() => {
    config.setOptions({
      rule: false,
    });
    if (previewData) {
      config.onInitTopologyData({
        ...previewData,
        locked: 1,
      });
    }
    return () => {
      if (props.history?.location?.state === undefined) {
        savePreviewData(undefined);
      }
    };
  }, []);

  const changePageState = () => {
    if ((props as any)?.history?.location?.state?.action !== 'edit') {
      props?.history.push(`/powerDistributionConfig`, {
        ...config.globalStaticData,
        isLoading: false,
      });
    } else {
      props?.history.push(`${(props as any)?.history?.location?.state?.backUrl ?? '/candy/draw'}`, {
        ...config.globalStaticData,
        isLoading: false,
      });
    }
  };
  // 禁用默认右键事件
  useEffect(() => {
    document.oncontextmenu = () => false;
    return () => {
      document.oncontextmenu = () => true;
    };
  }, []);
  const handleLoading = (flag: boolean = false) => {
    setLoading(flag);
  };
  return (
    <Spin spinning={loading}>
      <div className={styles.previewContainer}>
        <Header
          HeaderHeight={HeaderHeight}
          config={config}
          changePageState={changePageState}
          pageState={PAGE_TYPE.PREVIEW}
          state={props.history.location.state}
          handleLoading={handleLoading}
        />
        <div className={styles.previewContainer_diagram}>
          <Container
            config={config}
            context={PAGE_TYPE.PREVIEW}
            previewContainerStyle={{ width: '100%' }}
            operationType={OPERATION_TYPE.DIAGRAM}
          />
        </div>
      </div>
    </Spin>
  );
}

export default SugarHoc(PreviewPage);
