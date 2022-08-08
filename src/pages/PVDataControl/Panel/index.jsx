import React, { useEffect } from 'react';
import styles from './index.less';
import { useStaticState, useTRState } from '#/utils/trHooks';
import { ImageRes } from '@/assets/img/control';
import { Empty } from 'antd';
import { LoadingRender } from '#/base/TMainBasePage';
import { mqttCentre } from '#/utils/mqttCentre';
import { s12 } from '@topology/core';
import { getTableData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import hocModal from '@/components/ModalHoc';
import OperaHistory from '@/pages/PVDataControl/SecondPage/OperaHistory';

const Panel = (props = {}) => {
  const { configData = {}, filterObj = {} } = props;
  const [state, setState] = useTRState({
    data: [],
    errMsg: '',
    loading: false,
  });
  const staticState = useStaticState({
    prefix: '',
    dataCount: 0,
  });

  const onHandleMqttData = () => {};

  const onFetch = async () => {
    // mqttCentre.unsubscribe(staticState.prefix);
    // const params = {
    //   deviceNum: [],
    //   label: [],
    //   topic: s12(),
    // };
    // mqttCentre.subscribe(staticState.prefix, params.topic, onHandleMqttData);
    // const res = await getTableData(params);
    // if (res?.statusCode === HttpCode.SUCCESS) {
    //   staticState.dataCount = res?.count ?? 0;
    //   if (staticState.dataCount === 0) {
    //     mqttCentre.unsubscribe(staticState.prefix);
    //   }
    //   setState({
    //     data: [],
    //     loading: false,
    //   });
    // } else {
    //   setState({
    //     errMsg: res?.message ?? '获取数据失败',
    //     loading: false,
    //   });
    //   mqttCentre.unsubscribe(staticState.prefix);
    // }
  };

  useEffect(() => {
    if (Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeys?.length) {
      setState({
        errMsg: '',
        // loading: true, TODO
      });
      onFetch();
    } else {
      setState({
        errMsg: '暂无数据',
        loading: false,
      });
    }
  }, [filterObj]);

  const history = () => {
    hocModal.show(
      {
        title: '',
      },
      OperaHistory,
    );
  };

  const renderHeader = () => {
    return (
      <div className={styles.panel_header}>
        <div className={styles.panel_header_title}>{configData?.rightTit || ''}</div>
        <div className={styles.panel_header_icon} onClick={() => history()}>
          <img src={configData?.operaHistoryIcon || ''} />
          操作历史
        </div>
      </div>
    );
  };

  const renderCon = () => {
    if (state.errMsg?.length)
      return (
        <div className={styles.panel_empty}>
          <Empty
            imageStyle={{ height: '80px' }}
            image={ImageRes.work_empty}
            description={state.errMsg}
          />
        </div>
      );
  };

  const renderContent = () => {
    if (state.loading) return <LoadingRender />;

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
