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
import WiringCom from '@/pages/Sugar/WiringCom';

const Panel = (props = {}) => {
  const wiringRef = React.useRef(null);
  const { configData = {}, filterObj = {}, buttonPermissions = [], menuCode = '' } = props;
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
    const columns = [
      {
        title: 'A',
        dataIndex: 'key',
        width: 150,
      },
      {
        title: 'B',
        dataIndex: 'key',
      },
      {
        title: 'C',
        dataIndex: 'key',
      },
      {
        title: 'D',
        dataIndex: 'key',
      },
      {
        title: 'E',
        dataIndex: 'key',
        width: 200,
      },
      {
        title: 'F',
        dataIndex: 'key',
        width: 100,
      },
    ];
    const data = Array.from(
      {
        length: 100000,
      },
      (_, key) => ({
        key,
      }),
    );
    return (
      <div className={styles.panel_data_table}>
        {menuCode === 'WindControl' ? (
          <div>1</div>
        ) : // <VariableTable
        //   columns={columns}
        //   dataSource={data}
        //   scroll={{
        //     y: 300,
        //     x: '100vw',
        //   }}
        // />
        null}
        {menuCode === 'InverterControl' ? <div>2</div> : null}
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
  const onControlChange = (eventData) => {};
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
