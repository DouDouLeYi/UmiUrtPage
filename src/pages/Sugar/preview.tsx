import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Container } from './candy';
import styles from './index.less';
import { ConfigContext } from '@/layouts/SugarLayout';
import emitter from '#/utils/events';
import type { IPageProps } from './helper';
import { previewData, handleTopologyData, PAGE_TYPE } from './helper';
import Header from './candy/components/Header';
import { HeaderHeight } from './index';
import { useSize } from 'ahooks';
import type { Timeout } from 'ahooks/es/useRequest/src/types';
import { Spin } from 'antd';

export default function PreviewPage(props: IPageProps) {
  const [loading, setLoading] = useState(false);
  const config = useContext(ConfigContext);
  const size = useSize(config.current);
  const [first, setFirst] = useState(false);
  let timer: null | Timeout = null;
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
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, []);
  useEffect(() => {
    if (!size) return;
    if (!first) {
      setFirst(true);
      return;
    }
    timer = setTimeout(() => {
      config?.topology?.centerView();
    }, 200);
  }, [size]);
  const changePageState = () => {
    if ((props as any)?.history?.location?.state?.action !== 'edit') {
      props.history.goBack();
    } else {
      props?.history.push(`/powerDistributionConfig/draw`, {
        ...props?.history?.location?.state,
        isLoading: false,
      });
    }
  };
  // 禁用默认右键事件
  useEffect(() => {
    document.oncontextmenu = () => false;
    emitter.addListener('onChangeMnue', _onHandleResize);
    return () => {
      document.oncontextmenu = () => true;
      emitter.removeListener('onChangeMnue', _onHandleResize);
    };
  }, []);
  const _onHandleResize = () => {
    setTimeout(() => {
      config?.topology?.resize();
    }, 500);
  };
  const handleLoading = (flag: boolean = false) => {
    setLoading(flag);
  };
  return (
    <Spin spinning={loading}>
      <div className={styles.previewContainer}>
        <div className={styles.previewContainer_header}>
          <Header
            HeaderHeight={HeaderHeight}
            config={config}
            changePageState={changePageState}
            pageState={PAGE_TYPE.PREVIEW}
            state={props.history.location.state}
            handleLoading={handleLoading}
          />
        </div>
        <Container
          config={config}
          context={PAGE_TYPE.PREVIEW}
          previewContainerStyle={{ width: '100%' }}
        />
      </div>
    </Spin>
  );
}
