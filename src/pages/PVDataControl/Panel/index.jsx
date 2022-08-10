import React, { useEffect } from 'react';
import styles from './index.less';
import { useStaticState, useTRState } from '#/utils/trHooks';
import { PANEL_FOOTER_BTN_COM_ENUM } from '@/pages/PVDataControl/helper';
import { ImageRes } from '@/assets/img/control';
import { Button, Empty } from 'antd';
import { LoadingRender } from '#/base/TMainBasePage';
import { mqttCentre } from '#/utils/mqttCentre';
import { s12 } from '@topology/core';
import { getTableData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import hocModal from '@/components/ModalHoc';
import VariableTable from '@/pages/PVDataControl/components/VariableTable';
import { getColumnsFun } from '@/pages/PVDataControl/Panel/helper';
import WiringCom from '@/pages/Sugar/WiringCom';

const Panel = (props = {}) => {
  const wiringRef = React.useRef(null);
  const { configData = {}, filterObj = {}, buttonPermissions = [], menuCode = '' } = props;
  const [state, setState] = useTRState({
    data: [],
    errMsg: '',
    loading: false,
    selectedRowKeys: [],
    clientHeight: document.documentElement.clientHeight,
    checkAll: 0,
  });
  const staticState = useStaticState({
    prefix: '',
    dataCount: 0,
    resizeObserver: null,
    mqttTime: null,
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

  const onResize = () => {
    if (staticState.resizeTimer) {
      clearTimeout(staticState.resizeTimer);
      staticState.resizeTimer = null;
    }
    staticState.resizeTimer = setTimeout(() => {
      setState({
        clientHeight: document.documentElement.clientHeight,
      });
      clearTimeout(staticState.resizeTimer);
      staticState.resizeTimer = null;
    }, 500);
  };

  const mqttUpdateTime = () => {
    if (staticState.mqttTime) {
      clearInterval(staticState.mqttTime);
      staticState.mqttTime = null;
    }
    staticState.mqttTime = setInterval(() => {
      // TODO 续订
    }, 1000 * 60 * 50);
  };

  useEffect(() => {
    const dom = document.querySelector('#PVDCpanel');
    staticState.resizeObserver = new ResizeObserver(onResize);
    staticState.resizeObserver.observe(dom);
    return () => {
      staticState.resizeObserver.unobserve(dom);
      staticState.resizeObserver = null;
    };
  });

  useEffect(() => {
    mqttUpdateTime();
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
    return () => {
      clearInterval(staticState.mqttTime);
      staticState.mqttTime = null;
    };
  }, [filterObj]);

  const openAlertModal = (obj = {}) => {
    if (!obj?.Com) return;
    hocModal.show(
      {
        backgroundC: obj?.backgroundC ?? '',
        backdropFilterC: obj?.backdropFilterC ?? '',
        isShowHeader: obj?.isHeader ?? 1,
        menuCode,
        modalCode: obj?.code ?? '',
      },
      obj?.Com,
    );
  };

  const onSelectChange = (obj = {}) => {
    setState({
      selectedRowKeys: Object.keys(obj)?.map(Number),
      checkAll: 2,
    });
  };

  const onControlChange = (eventData) => {};

  const renderHeader = () => {
    return (
      <div className={styles.panel_header}>
        <div className={styles.panel_header_title}>{configData?.rightTit || ''}</div>
        <div
          className={styles.panel_header_icon}
          onClick={() => openAlertModal({ ...PANEL_FOOTER_BTN_COM_ENUM.history })}
        >
          <img src={configData?.operaHistoryIcon || ''} />
          操作历史
        </div>
      </div>
    );
  };

  const renderConContent = () => {
    const tableList = ['WindControl', 'InverterControl'],
      isTable = tableList?.includes(menuCode);
    let columns = [],
      data = [];
    if (isTable) {
      columns = getColumnsFun(menuCode);
      data = Array.from(
        {
          length: 10000,
        },
        (_, key) => ({
          key,
        }),
      );
    }
    return (
      <div className={styles.panel_data_table} id={'PVDCpanel'}>
        {isTable ? (
          <VariableTable
            columns={columns}
            dataSource={data}
            checkAll={state.checkAll}
            rowSelection={{
              fixed: true,
              selectedRowKeys: state.selectedRowKeys,
              onChange: (keys) => {
                setState({
                  checkAll: keys?.length ? 1 : 0,
                  selectedRowKeys: keys,
                });
              },
            }}
            onSelectChange={onSelectChange}
            scroll={{
              y: state.clientHeight - 272,
              x: 'max-content',
            }}
          />
        ) : null}
        {menuCode === 'BoosterStationControl' ? (
          <WiringCom
            isControl={true}
            ref={wiringRef}
            onControlChange={onControlChange}
            response={{}}
            globalData={{ deptNum: '' }}
          />
        ) : null}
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
    return (
      <div className={styles.panel_data}>
        {renderConContent()}
        {configData?.isFooterButton ? (
          <div className={styles.panel_data_footer}>
            <span>控制</span>
            <div className={styles.pdf_btn}>
              {configData?.buttonRightList?.map((c) => {
                const dis = buttonPermissions?.filter(
                  (b) => b?.menuCode?.split(configData?.btnPrefix)[0] === c?.code,
                );
                return (
                  <Button
                    key={c?.code}
                    type={'primary'}
                    disabled={!!dis?.length} // TODO !dis?.length
                    onClick={() => openAlertModal(c)}
                  >
                    {c?.title}
                  </Button>
                );
              })}
            </div>
          </div>
        ) : null}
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
