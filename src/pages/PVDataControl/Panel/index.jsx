import React, { useEffect } from 'react';
import styles from './index.less';
import { useStaticState, useTRState } from '#/utils/trHooks';
import { PANEL_FOOTER_BTN_COM_ENUM } from '@/pages/PVDataControl/helper';
import { ImageRes } from '@/assets/img/control';
import { Button, Empty, Spin } from 'antd';
import { s12 } from '@topology/core';
import {
  continueSubscription,
  getInitializationData,
  getWindInverterData,
} from '@/services/PVDataControl';
import { HttpCode } from '#/utils/contacts';
import hocModal from '@/components/ModalHoc';
import VariableTable from '@/pages/PVDataControl/components/VariableTable';
import { getColumnsFun } from '@/pages/PVDataControl/Panel/helper';
import WiringCom from '@/pages/Sugar/WiringCom';
import { clearMqtt, clientMqtt } from '@/pages/helper';
import { useSize } from 'ahooks';
import { mqttCentre } from '#/utils/mqttCentre';

const Panel = (props = {}) => {
  const wiringRef = React.useRef(null),
    panelRef = React.useRef(null),
    size = useSize(panelRef);
  const {
    configData = {},
    filterObj = {},
    buttonPermissions = [],
    menuCode = '',
    currentUser = {},
    deptList = [],
    setChoice,
  } = props;
  const [state, setState] = useTRState({
    data: [],
    dataObj: {},
    wiringData: {},
    errMsg: '暂无数据',
    loading: false,
    selectedRowKeys: [],
    checkAll: 0,
  });
  const staticState = useStaticState({
    prefix: 'PVDPanel',
    mqttTime: null,
    mqttEnum: { mqttType: 'uuid', topic: s12(), key: s12() },
    filterObj: {},
    mqttObj: {},
    mqttTimer: null,
  });

  const onWiringFetch = async () => {
    const params = {
      deptNum: Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeys[0] || '',
      topic: staticState.mqttEnum.topic || s12(),
      menuCode,
    };
    const res = await getInitializationData(params);
    setChoice(true);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({
        wiringData: res?.data || {},
        loading: false,
      });
    } else {
      setState({
        errMsg: res?.message ?? '获取数据失败',
        loading: false,
      });
    }
  };

  const onFetch = async () => {
    const selectDept = Object.values(filterObj?.deviceFilter || {})[0] || {};
    const params = {
      deptNum: selectDept?.selectedKeysDeptNumList[0] || '',
      assetNums: selectDept?.selectedKeys || [],
      menuCode,
      topic: staticState.mqttEnum.topic || s12(),
    };
    const res = await getWindInverterData(params);
    setChoice(true);
    if (res?.statusCode === HttpCode.SUCCESS) {
      let newData = [],
        newDataObj = {};
      res?.data?.forEach((d) => {
        const slideObj = {
          ...d,
          key: d?.assetNum || '',
          assetName:
            Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeysPointObj[d?.assetNum] ||
            '',
        };
        newData.push(slideObj);
        newDataObj[d?.assetNum] = slideObj;
      });

      setState({
        data: newData,
        dataObj: newDataObj,
        loading: false,
        errMsg: !res?.data?.length ? '暂无数据' : '',
      });
    } else {
      setState({
        errMsg: res?.message ?? '获取数据失败',
        loading: false,
      });
    }
  };

  const mqttUpdateTime = () => {
    if (staticState.mqttTime) {
      clearInterval(staticState.mqttTime);
      staticState.mqttTime = null;
    }
    staticState.mqttTime = setInterval(() => {
      let res = continueSubscription(staticState.mqttEnum.topic || s12());
      if (res?.statusCode !== HttpCode.SUCCESS) {
        mqttUpdateTime();
      }
    }, 1000 * 60 * 50);
  };

  const clientMessage = (res = []) => {
    if (menuCode === 'BoosterStationControl') {
      wiringRef?.current?.renderIcon(res);
      return;
    }
    staticState.mqttObj = {};
    res?.forEach((d) => {
      staticState.mqttObj[d?.assetNum] = { ...(staticState.mqttObj[d?.assetNum] || {}) };
      staticState.mqttObj[d?.assetNum][d?.label] = d?.value ?? '';
    });
    if (staticState.mqttTimer) return;
    staticState.mqttTimer = setTimeout(() => {
      let newDataObj = _.cloneDeep(state.dataObj);
      Object.keys(staticState.mqttObj || {})?.forEach((o) => {
        Object.keys(staticState.mqttObj[o] || {})?.forEach((s) => {
          if (!newDataObj[o]) return;
          newDataObj[o][s] = staticState.mqttObj[o][s] || '';
        });
      });

      setState({
        dataObj: { ...newDataObj },
      });
      clearTimeout(staticState.mqttTimer);
      staticState.mqttTimer = null;
      staticState.mqttObj = {};
    }, 500);
  };

  const monitorMqttChange = () => {
    clientMqtt({
      list: [{ ...staticState.mqttEnum, topic: `/web/${staticState.mqttEnum.topic}` }],
      callBack: clientMessage,
      prefix: staticState.prefix,
    });
  };

  const monitorMqttConnect = () => {
    mqttCentre.subscribeReconnect(`${staticState.prefix}Reconnect`, async () => {
      setChoice(false);
      if (filterObj?.isFetch) {
        const params = {
          deptNum: Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeys[0] || '',
          topic: staticState.mqttEnum.topic || s12(),
          menuCode,
        };
        const res = await getInitializationData(params);
        setChoice(true);
        if (res?.statusCode === HttpCode.SUCCESS) {
          setState({
            wiringData: res?.data || {},
            loading: false,
          });
        }
      } else {
        const selectDept = Object.values(filterObj?.deviceFilter || {})[0] || {};
        const params = {
          deptNum: selectDept?.selectedKeysDeptNumList[0] || '',
          assetNums: selectDept?.selectedKeys || [],
          menuCode,
          topic: staticState.mqttEnum.topic || s12(),
        };
        const res = await getWindInverterData(params);
        setChoice(true);
        if (res?.statusCode === HttpCode.SUCCESS) {
          let newData = [],
            newDataObj = {};
          res?.data?.forEach((d) => {
            const slideObj = {
              ...d,
              key: d?.assetNum || '',
              assetName:
                Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeysPointObj[
                  d?.assetNum
                ] || '',
            };
            newData.push({ ...slideObj });
            newDataObj[d?.assetNum] = { ...slideObj };
          });

          setState({
            data: newData,
            dataObj: newDataObj,
          });
        }
      }
    });
  };

  useEffect(() => {
    monitorMqttChange();
  }, [state.data?.length, state.wiringData]);

  useEffect(() => {
    if (_.isEqual(filterObj, staticState.filterObj) && !state.errMsg?.length) return;
    staticState.filterObj = _.cloneDeep(filterObj);
    if (Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeys?.length) {
      mqttUpdateTime();

      const topicKey = s12();
      setState({
        errMsg: '',
        loading: true,
        selectedRowKeys: [],
        checkAll: 0,
      });
      setChoice(false);
      staticState.mqttEnum.topic = topicKey;
      staticState.mqttEnum.key = topicKey;
      monitorMqttConnect();
      if (filterObj?.isFetch) {
        onWiringFetch();
      } else {
        onFetch();
      }
    } else {
      setState({
        errMsg: '暂无数据',
        loading: false,
      });
    }
    return () => {
      clearInterval(staticState.mqttTime);
      staticState.mqttTime = null;
      clearMqtt({
        list: [{ ...staticState.mqttEnum, topic: `/web/${staticState.mqttEnum.topic}` }],
        prefix: staticState.prefix,
      });
      mqttCentre.unsubscribeReconnect(`${staticState.prefix}Reconnect`);
    };
  }, [filterObj]);

  const openAlertModal = (obj = {}) => {
    if (!obj?.Com) return;
    let deptNumList = [];
    deptList?.forEach((d) => {
      if (!deptNumList.includes(d?.deptNum)) deptNumList.push(d?.deptNum || '');
    });
    hocModal.show(
      {
        backgroundC: obj?.backgroundC ?? '',
        backdropFilterC: obj?.backdropFilterC ?? '',
        isShowHeader: obj?.isHeader ?? 1,
        menuCode,
        modalCode: obj?.code ?? '',
        apiCode: obj?.IssueCode ?? '',
        selectData: state.selectedRowKeys,
        deptNumList,
        currentUser,
      },
      obj?.Com,
    );
  };

  const onSelectChange = (obj = {}) => {
    setState({
      selectedRowKeys: Object.keys(obj),
      checkAll: 2,
    });
  };

  const onControlChange = (obj = {}) => {
    const objEnum = PANEL_FOOTER_BTN_COM_ENUM[obj?.id] || {};
    let deptNumList = [];
    deptList?.forEach((d) => {
      if (!deptNumList.includes(d?.deptNum)) deptNumList.push(d?.deptNum || '');
    });
    hocModal.show(
      {
        backgroundC: objEnum?.backgroundC ?? '',
        backdropFilterC: objEnum?.backdropFilterC ?? '',
        isShowHeader: objEnum?.isHeader ?? 1,
        menuCode,
        modalCode: objEnum?.code ?? '',
        apiCode: obj?.IssueCode ?? '',
        selectData: [obj?.data?.deviceNum || ''],
        currentUser,
        deptNumList,
        boosterBody: obj || {},
      },
      objEnum?.Com,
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
    const tableList = ['WindControl', 'InverterControl'],
      isTable = tableList?.includes(menuCode);
    let columns = [];
    if (isTable) {
      columns = getColumnsFun(menuCode);
    }
    return (
      <div className={styles.panel_data_table}>
        {isTable ? (
          <VariableTable
            columns={columns}
            dataSource={Object.values(state.dataObj)}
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
              y: (size?.height || document.documentElement?.clientHeight) - 212,
              x: 'max-content',
            }}
          />
        ) : null}
        {menuCode === 'BoosterStationControl' ? (
          <WiringCom
            isControl={true}
            ref={wiringRef}
            onControlChange={onControlChange}
            response={{
              draw: state.wiringData?.linePageStyle || '{}',
              data: state.wiringData?.wiringDiagramValues || [],
            }}
            globalData={{
              deptNum: Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeys[0] || '',
            }}
          />
        ) : null}
      </div>
    );
  };
  const renderCon = () => {
    if (state.loading) return <Spin />;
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
                  (b) => b?.menuCode?.split(configData?.btnPrefix)[1] === c?.code,
                );
                return (
                  <Button
                    key={c?.code}
                    type={'primary'}
                    disabled={!dis?.length || !state.selectedRowKeys?.length}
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
    return (
      <React.Fragment>
        {renderHeader()}
        {renderCon()}
      </React.Fragment>
    );
  };

  return (
    <div className={styles.panel} ref={panelRef}>
      {renderContent()}
    </div>
  );
};

export default Panel;
