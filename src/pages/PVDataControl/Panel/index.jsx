import React, { useEffect } from 'react';
import styles from './index.less';
import { useTRState } from '#/utils/trHooks';
import { ImageRes } from '@/assets/img/control';
import { Empty } from 'antd';
import { LoadingRender } from '#/base/TMainBasePage';

const Panel = (props = {}) => {
  const { configData = {}, filterObj = {} } = props;
  const [state, setState] = useTRState({
    data: [],
    errMsg: '',
    loading: false,
  });

  const onFetch = () => {
    setState({
      data: [],
      errMsg: '',
    });
  };

  useEffect(() => {
    if (Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeys?.length) {
      onFetch();
    } else {
      setState({
        errMsg: '暂无数据',
        loading: false,
      });
    }
  }, [filterObj]);

  const renderHeader = () => {
    return (
      <div className={styles.panel_header}>
        <div className={styles.panel_header_title}>{configData?.rightTit || ''}</div>
        <div className={styles.panel_header_icon}>
          <img src={configData?.operaHistoryIcon || ''} />
          操作历史
        </div>
      </div>
    );
  };

  const renderCon = () => {};

  const renderContent = () => {
    if (state.loading) return <LoadingRender />;
    if (state.errMsg?.length)
      return (
        <Empty
          imageStyle={{ height: '80px', marginTop: '100px' }}
          image={ImageRes.work_empty}
          description={state.errMsg}
        />
      );

    return (
      <React.Fragment>
        {renderHeader()}
        {renderCon()}
      </React.Fragment>
    );
  };

  return <div className={styles.panel}>{renderContent()}</div>;
};

export default Panel;
