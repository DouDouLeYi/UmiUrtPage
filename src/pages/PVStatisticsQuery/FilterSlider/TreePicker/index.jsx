import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import styles from './index.less';
import { useTRState, useStaticState } from '#/utils/trHooks';
import { Spin } from 'antd';
import { CaretDownOutlined, CaretRightOutlined } from '#/utils/antdIcons';
import { cacheData } from './helper';
import { getDeviceData, getPointData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import PickerView from './PickerView';
import message from '#/components/Message';

const TreePicker = forwardRef((props, ref) => {
  const {
    configData = {},
    filterObj,
    selectSelectId,
    isTreeHeader = false,
    isTreeFooter = false,
    isTreeHeightAuto = false,
    isCheck = false,
    isLastCheck = false,
    isLimitCheckCount = false,
  } = props;
  const ceDianRef = useRef(null);
  const sheBeiRef = useRef(null);
  const point = useStaticState({
    autoPoint: false,
  });

  const [state, setState] = useTRState({
    dataList: configData?.classifyList ?? [],
    deviceLoading: false,
    spinLoading: false,
    deviceErrMsg: '',
    deviceList: [],
    deviceObj: {},
    deviceCanObj: {},
    pointList: [],
    pointObj: [],
    pointErrMsg: '',
    pointFlag: false,
    selectId: selectSelectId ?? configData?.classifyList?.[0]?.deviceId ?? '',
  });
  const setSearchText = (bool = false) => {
    ceDianRef?.current?.setSearchText?.();
    ceDianRef?.current?.setShowSearchText?.();
    if (!bool) {
      sheBeiRef?.current?.setSearchText?.();
      sheBeiRef?.current?.setShowSearchText?.();
    }
  };
  const onChange = (deviceId, isTemp = false, isOwn = false) => {
    if (state.deviceLoading) return;
    point.autoPonit = isTemp;
    if (isTemp && state.selectId === deviceId) {
      onChangePoint();
    }
    const newSelectId = isOwn && state.selectId === deviceId ? '' : deviceId;
    setState({
      selectId: newSelectId,
      pointFlag: false,
    });
    props.setSelectId?.(newSelectId);
  };
  const onFetchDeviceData = async () => {
    if (state?.selectId?.length === 0) return;
    const cpData = cacheData.equipment[state.selectId] ?? {};
    const cPointData = cacheData.point[state.selectId] ?? {};
    if ((cpData?.list ?? []).length > 0) {
      let pObj = {};
      if ((cPointData?.list ?? []).length > 0) {
        pObj.pointFlag = true;
        pObj.spinLoading = false;
        pObj.pointErrMsg = '';
        pObj.pointList = cPointData?.list ?? [];
        pObj.pointObj = cPointData?.dataObj ?? {};
      }
      setState({
        deviceList: cpData?.list ?? [],
        deviceObj: cpData?.dataObj ?? {},
        deviceCanObj: cpData?.canObj ?? {},
        deviceLoading: false,
        ...pObj,
      });
    } else {
      setState({ deviceLoading: true });
      const res = await getDeviceData(state.selectId);
      if (res?.statusCode === HttpCode.SUCCESS) {
        cacheData.equipment[state.selectId] = {
          list: res?.dataList ?? [],
          dataObj: res?.dataObj ?? {},
          canObj: res?.canObj ?? {},
        };
        setState({
          deviceObj: res?.dataObj ?? {},
          deviceList: res?.dataList ?? [],
          deviceCanObj: res?.canObj ?? {},
          deviceLoading: false,
          deviceErrMsg: '',
        });
      } else {
        setState({
          deviceLoading: false,
          deviceErrMsg: res?.message ?? '获取数据失败',
        });
      }
    }
  };
  const onChangePoint = async () => {
    const selectDevice = filterObj?.deviceFilter?.[state.selectId]?.selectedKeys ?? [];
    setSearchText(true);
    if (selectDevice.length > 0) {
      let deptNum = [],
        model = [];
      selectDevice.forEach((m) => {
        if (state.deviceObj[m]?.model?.length > 0) {
          model.push(state.deviceObj[m]?.model);
        }
        if (state.deviceObj[m]?.stationDeptNum?.length > 0) {
          deptNum.push(state.deviceObj[m]?.stationDeptNum);
        }
      });
      setState({ spinLoading: true });
      const res = await getPointData({
        deptNum: _.uniq(deptNum),
        model: _.uniq(model),
      });
      if (res?.statusCode === HttpCode.SUCCESS) {
        cacheData.point[state.selectId] = {
          list: res?.dataList ?? [],
          dataObj: res?.dataObj ?? {},
        };
        setState({
          pointFlag: true,
          spinLoading: false,
          pointErrMsg: '',
          pointList: res?.dataList ?? [],
          pointObj: res?.dataObj ?? {},
        });
      } else {
        setState({
          pointFlag: true,
          spinLoading: false,
          pointErrMsg: res?.message ?? '获取数据失败',
        });
      }
    } else {
      message.info('请选择设备');
    }
  };
  useImperativeHandle(ref, () => {
    return {
      onChange,
      onChangePoint,
      setSearchText,
    };
  });
  React.useEffect(() => {
    if (props?.deviceList) return;
    onFetchDeviceData();
  }, [state.selectId]);

  React.useEffect(() => {
    if (props?.deviceList) {
      setState({
        deviceList: props?.deviceList ?? [],
        deviceObj: props?.deviceObj ?? {},
        deviceCanObj: props?.deviceCanObj ?? {},
        deviceLoading: false,
      });
    }
  }, []);

  React.useEffect(() => {
    if (point.autoPonit) {
      point.autoPonit = false;
      onChangePoint();
    }
  }, [state.deviceList]);
  return (
    <div className={styles.container}>
      {state.dataList.map((m) => {
        const isUnfold = state.selectId === m.deviceId;
        return (
          <div
            className={`${styles.tree_item} ${isTreeHeader ? styles.tree_item_nomar : ''}`}
            key={m.deviceId}
          >
            {!isTreeHeader ? (
              <div
                className={`${styles.tree_item_header} ${
                  state.deviceLoading ? styles.tree_item_noheader : ''
                }`}
                onClick={() => {
                  onChange(m.deviceId, false, true);
                }}
              >
                <div className={styles.tree_item_icon}>
                  {isUnfold ? <CaretDownOutlined /> : <CaretRightOutlined />}
                </div>
                <div className={styles.tih_title}>
                  {m.title}
                  {Object.values(filterObj?.deviceFilter || {})[0]?.selectedPointKeys?.length &&
                  Object.keys(filterObj?.deviceFilter || {})[0] === m.deviceId ? (
                    <span>
                      (已选
                      {(Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeys?.length ||
                        1) *
                        (Object.values(filterObj?.deviceFilter || {})[0]?.selectedPointKeys
                          ?.length || 1)}
                      )
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}
            {isUnfold ? (
              <Spin spinning={state.spinLoading}>
                <div className={`${styles.picker} ${isTreeHeader ? styles.picker_noMar : ''}`}>
                  <PickerView
                    loading={state.deviceLoading}
                    dataObj={state.deviceObj}
                    sourceTag={m.deviceId}
                    selectTreeTag={'treeSelectedKeys'}
                    classTag={'deviceFilter'}
                    isTemporary={true}
                    selectTag={'selectedKeys'}
                    filterObj={filterObj}
                    setFilterObj={props.setFilterObj}
                    errMsg={state.deviceErrMsg}
                    canObj={state.deviceCanObj}
                    dataList={state.deviceList}
                    onChangePoint={onChangePoint}
                    ref={sheBeiRef}
                    isTreeFooter={isTreeFooter}
                    isTreeHeightAuto={isTreeHeightAuto}
                    isCheck={isCheck}
                    isLastCheck={isLastCheck}
                    isLimitCheckCount={isLimitCheckCount}
                  />
                  {state.pointFlag ? (
                    <React.Fragment>
                      <div className={styles.picker_line} />
                      <PickerView
                        dataObj={state.pointObj}
                        sourceTag={m.deviceId}
                        isList={true}
                        ref={ceDianRef}
                        selectTreeTag={'treeSelectedPointKeys'}
                        classTag={'deviceFilter'}
                        selectTag={'selectedPointKeys'}
                        filterObj={filterObj}
                        setFilterObj={props.setFilterObj}
                        errMsg={state.pointFlag}
                        canObj={state.pointObj}
                        dataList={state.pointList}
                        isTreeFooter={isTreeFooter}
                        isTreeHeightAuto={isTreeHeightAuto}
                        isCheck={isCheck}
                        isLastCheck={isLastCheck}
                        isLimitCheckCount={isLimitCheckCount}
                      />
                    </React.Fragment>
                  ) : null}
                </div>
              </Spin>
            ) : null}
          </div>
        );
      })}
    </div>
  );
});

export default TreePicker;
