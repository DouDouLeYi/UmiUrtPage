import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Container } from './candy';
import styles from './index.less';
import { ConfigContext } from '@/layouts/SugarLayout';
import emitter from '#/utils/events';
import type { IPageProps } from './helper';
import { previewData, handleTopologyData, PAGE_TYPE } from './helper';
import Header from './candy/components/Header';
import { HeaderHeight } from './index';
import { useSize, useThrottleFn } from 'ahooks';
import { Spin } from 'antd';

export default function PreviewPage(props: IPageProps) {
  const [loading, setLoading] = useState(false);
  const config = useContext(ConfigContext);
  const size = useSize(config.current);
  const [first, setFirst] = useState(false);
  config.setContext('preview');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_, setForce] = useState(0);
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
  const { run } = useThrottleFn(
    () => {
      if (config.context === 'edit') {
        config?.topology?.centerView();
      } else {
        config?.topology?.fitView(true, 8);
      }
    },
    { wait: 300, leading: false },
  );
  useEffect(() => {
    if (!size) return;
    if (!first) {
      setFirst(true);
      return;
    }
    run();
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
        <Header
          HeaderHeight={HeaderHeight}
          config={config}
          changePageState={changePageState}
          pageState={PAGE_TYPE.PREVIEW}
          state={props.history.location.state}
          handleLoading={handleLoading}
        />
        <div style={{ flex: 1 }}>
          <Container
            config={config}
            context={PAGE_TYPE.PREVIEW}
            previewContainerStyle={{ width: '100%', height: '100%' }}
          />
        </div>
      </div>
    </Spin>
  );
}
