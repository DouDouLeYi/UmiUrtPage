import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Container } from './candy';
import styles from './index.less';
import { ConfigContext } from '@/layouts/SugarLayout';

import type { IPageProps } from './helper';
import { previewData, handleTopologyData, PAGE_TYPE } from './helper';
import Header from './candy/components/Header';
import { HeaderHeight } from './index';

export default function PreviewPage(props: IPageProps) {
  const config = useContext(ConfigContext);
  config.setContext('preview');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [force, setForce] = useState(0);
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
  }, []);
  const changePageState = () => {
    props.history.goBack();
  };
  return (
    <div className={styles.previewContainer}>
      <Header
        HeaderHeight={HeaderHeight}
        config={config}
        changePageState={changePageState}
        pageState={PAGE_TYPE.PREVIEW}
      />
      <Container
        config={config}
        context={PAGE_TYPE.PREVIEW}
        previewContainerStyle={{ width: '100vw' }}
      />
    </div>
  );
}
