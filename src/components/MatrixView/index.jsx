import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import _ from 'lodash';
import styles from './index.less';
import hocModal from '@/components/ModalHoc';
import StringTable from './String';
import Equipment from './Equipment';
import WeatherInformation from '@/pages/Centralized/components/Header/weatherInformation';
import Empty from '#/components/Empty/index';
import { Spin } from 'antd';
import { connect } from 'dva';
import { setSiteData } from './helper';
import { ImageRes } from '@/assets/img/control/index';
import { EQUIMENT_ENUM_IMG } from '@/components/MatrixView/Equipment/helper';
import { useMount, useSize, useSetState, useHover, useDebounceFn } from 'ahooks';
import { itemSize, EQUIPMENT_STATUS_INFO, STATION_URL_ENUM } from '@/pages/helper';
import { getChildAsset } from '@/services/monitoring';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import VList from 'react-virtualized/dist/commonjs/List';
import { OnHistory } from '#/utils/interactive';
import ModSingel from '@/pages/Centralized/FanMatrix/components/modSingel';
import { draught } from '@/pages/Centralized/FanMatrix/draught';
import { getDecimals } from '@/pages/PhotovoltaicPV/helper';
import { useStaticState } from '#/utils/trHooks';

const cache = new VCellMeasurerCache({
  defaultHeight: 50,
  fixedWidth: true,
});
const distance = 30;
let toPos = true;

const MatrixView = forwardRef((_props = {}, ref) => {
  const [state, setState] = useSetState({
    allSiteDataObj: new window.Map(),
    allSiteIDObj: new window.Map(),
    partsDataSet: {}, // 部件数据
    siteDataSet: new window.Map(), // 设备数据集合
    siteIDSet: new window.Map(), // 设备id集合
    siteSingleIds: {}, // 单个场集合
    sumObj: {}, // 每个场的总功
    activeParts: {}, // 当前选中部件
    activeStatus: new window.Map(), // 当前选中的状态
    checkData: {}, // 选中的设备
    rowId: '',
    MQTTData: {},
    scrollLoading: false,
    clickObj: {},
    timeout: 500,
  });
  const VListRef = useRef();
  const boxRef = useRef();
  const size = useSize(boxRef);
  const staticState = useStaticState({
    scrollObj: {
      clientHeight: 0,
      scrollHeight: 0,
      scrollTop: 0,
    },
    weatherInformationList: [],
    partData: { ...(_props?.partData || {}) },
  });
  React.useEffect(() => {
    staticState.partData = { ...(_props?.partData || {}) };
  }, [_props?.partData || {}]);
  // 监听scroll
  const scrollChange = () => {
    if (_props?.disPlay !== 'all') return;
    const { clientHeight, scrollHeight, scrollTop } = staticState.scrollObj;

    if (!clientHeight && !scrollHeight) return;
    if (scrollTop + clientHeight >= scrollHeight - distance && !state.scrollLoading) {
      _props?._onLoadData && _props?._onLoadData();
    }
  };

  useHover(() => document.getElementById(_props?.ById || 'pv-viewpage'), {
    onEnter: () => {
      _props.isShowFullScreenIcon && _props.isShowFullScreenIcon(true);
    },
    onLeave: () => {
      _props.isShowFullScreenIcon && _props.isShowFullScreenIcon(false);
    },
  });

  // 筛选页面展示的数据
  const setFilterData = async (res = {}) => {
    let data = await setSiteData(res?.data || {}, state.activeParts, state.activeStatus);
    let { siteIDSet, siteDataSet } = state,
      _siteIDSet = siteIDSet?.size ? new window.Map([...siteIDSet]) : new window.Map(),
      _siteDataSet = siteDataSet?.size ? new window.Map([...siteDataSet]) : new window.Map(),
      selectDept = data?.listObj?.get(_props?.disPlay || 'all') || {};

    _.map(Object.keys(selectDept) || [], (_dn) => {
      if (!_siteIDSet.has(_dn)) {
        _siteIDSet.set(_dn, { ...(selectDept[_dn] || {}) });
      }
    });
    _.map(Object.keys(data?.dataObj) || [], (_d) => {
      if (!_siteDataSet.has(_d)) {
        let eventObj = {};
        const slide = data?.dataObj[_d] || {};
        (slide?.assetInfo?.eventInfo || []).forEach((_e) => {
          if (eventObj[_e?.eventType]) {
            eventObj[_e?.eventType][_e?.id] = { ...(_e || {}) };
          } else {
            eventObj[_e?.eventType] = { [_e?.id]: { ...(_e || {}) } };
          }
        });
        _siteDataSet.set(_d, { ...slide, eventObj });
      }
    });

    setState({
      siteIDSet: _siteIDSet,
      siteDataSet: _siteDataSet,
    });
  };

  const _scrollToPos = () => {
    VListRef?.current?.scrollToPosition(toPos ? 1 : 0);
  };

  // 处理列表数据
  const upData = async (response = {}) => {
    setFilterData(response || {});
    if (response?.page === 1) {
      toPos = toPos ? false : true;
      _scrollToPos();
    }
    cache?.clear(state.siteIDSet?.size - 1);
  };

  const setDeptSum = (res = {}) => {
    setState({
      sumObj: res || {},
    });
  };

  // 控制上拉加载loading
  const upScrollLoading = (bool = false) => {
    setState({
      scrollLoading: bool,
    });
    cache?.clear(state.siteIDSet?.size - 1);
  };

  const upDataObj = (obj = {}, objKey = {}) => {
    let {
        siteDataSet,
        siteIDSet,
        partsDataSet,
        sumObj,
        activeStatus,
        activeParts,
        allSiteDataObj,
        allSiteIDObj,
      } = state,
      _siteIDSet = siteIDSet?.size ? new window.Map([...siteIDSet]) : new window.Map(),
      _siteDataSet = siteDataSet?.size ? new window.Map([...siteDataSet]) : new window.Map(),
      _partsDataSet = { ...(partsDataSet || {}) },
      _sumObj = { ...(sumObj || {}) };
    if (!Object.keys(obj)?.length) return;

    _.map(Object.keys(obj || {}) || [], (_d) => {
      _.map(Object.keys(obj[_d] || {}) || [], (_t) => {
        const _deptSlide = obj[_d][_t] || {},
          assetSlide = _siteDataSet.get(_deptSlide?.assetNum) || {},
          MQTTSlide = !activeStatus?.size ? true : activeStatus?.has(_deptSlide?.value);
        if (!staticState.partData[_deptSlide.deptNum]) return;
        if (_d === objKey?.MQTTDeptMessageKey) {
          if (_siteDataSet?.has(_deptSlide?.assetNum)) {
            const ALL_ENUM = {
              active_power: 'total_active_power',
              daily_power: 'total_daily_power',
              reactive_power: 'total_reactive_power',
            };
            if (
              Object.keys(ALL_ENUM)?.includes(_deptSlide?.code) &&
              _sumObj[_deptSlide?.deptNum]?.treeData &&
              _sumObj[_deptSlide?.deptNum]?.treeData[assetSlide?.assetInfo?.jiDianXianLu] &&
              _sumObj[_deptSlide?.deptNum]?.treeData[assetSlide?.assetInfo?.jiDianXianLu][
                ALL_ENUM[_deptSlide?.code]
              ]
            ) {
              _sumObj[_deptSlide?.deptNum].treeData[assetSlide?.assetInfo?.jiDianXianLu][
                ALL_ENUM[_deptSlide?.code]
              ] -= assetSlide.assetInfo[_deptSlide?.code] / 1000;
              _sumObj[_deptSlide?.deptNum].treeData[assetSlide?.assetInfo?.jiDianXianLu][
                ALL_ENUM[_deptSlide?.code]
              ] += _deptSlide?.value / 1000;
            }
            _siteDataSet.get(_deptSlide?.assetNum).assetInfo[_deptSlide?.code] =
              _deptSlide?.value || '';
            if (_deptSlide?.code === 'status') {
              let defaultSlide = _siteIDSet?.get(_deptSlide?.deptNum)?.list?.size
                  ? _siteIDSet?.get(_deptSlide?.deptNum)?.list
                  : new window.Map(),
                _slideAssetInfo = _siteDataSet?.get(_deptSlide?.assetNum)?.assetInfo || {};

              if (defaultSlide?.has(_deptSlide?.assetNum) && !MQTTSlide) {
                defaultSlide?.delete(_deptSlide?.assetNum);
                _siteDataSet?.delete(_deptSlide?.assetNum);
                if (!defaultSlide?.size) {
                  _siteIDSet?.delete(_deptSlide?.deptNum);
                }
              }
              _slideAssetInfo.statusDesc = _deptSlide?.description || '';
              _slideAssetInfo.statusTag.statusDesc = _deptSlide?.description || '';
              _slideAssetInfo.statusTag.status = _deptSlide?.value || '';
            } else if (_deptSlide?.code === 'chargestatus') {
              let _slideAssetInfo = _siteDataSet?.get(_deptSlide?.assetNum)?.assetInfo || {};
              _slideAssetInfo.chargeStatusDesc = _deptSlide?.description || '';
              _slideAssetInfo.chargeStatusTag.chargeStatusDesc = _deptSlide?.description || '';
              _slideAssetInfo.chargeStatusTag.chargestatus = _deptSlide?.value || '';
            }
          } else if (
            allSiteDataObj?.has(_deptSlide?.assetNum) &&
            _deptSlide?.code === 'status' &&
            MQTTSlide &&
            allSiteDataObj?.has(_deptSlide?.assetNum)?.assetInfo?.assetType ===
              activeParts?.assetType
          ) {
            if (!_siteIDSet?.has(_deptSlide?.deptNum)) {
              let _numList = new window.Map();
              _numList.set(_deptSlide?.assetNum, _deptSlide?.assetNum);
              _siteIDSet?.set(_deptSlide?.deptNum, {
                ...(allSiteIDObj.get(_deptSlide?.deptNum) || {}),
                list: _numList,
              });
            } else {
              _siteIDSet
                ?.get(_deptSlide?.deptNum)
                ?.list?.set(_deptSlide?.assetNum, _deptSlide?.assetNum);
            }
            if (!_siteDataSet?.has(_deptSlide?.assetNum)) {
              allSiteDataObj.get(_deptSlide?.assetNum).assetInfo[_deptSlide?.code] =
                _deptSlide?.value || '';
              _siteDataSet?.set(_deptSlide?.assetNum, {
                ...(allSiteDataObj.get(_deptSlide?.assetNum) || {}),
              });
            }
          }
        } else if (_d === objKey?.MQTTStatusCountKey) {
          let _partsSlide = _partsDataSet[_deptSlide?.assetType] || {};
          if (!staticState.partData[_deptSlide.deptNum][_deptSlide.assetType]) return;
          _.map(
            Object.keys(
              staticState.partData[_deptSlide.deptNum][_deptSlide.assetType]?.status || {},
            ) || [],
            (_sd) => {
              _partsSlide.status[_sd].count -=
                staticState.partData[_deptSlide?.deptNum][_deptSlide?.assetType]?.status[_sd]
                  ?.count || 0;
              staticState.partData[_deptSlide.deptNum][_deptSlide.assetType].status[_sd].count = 0;
            },
          );
          _.map(_deptSlide?.stateData || [], (_s) => {
            if (_partsSlide.status[_s?.status] === undefined) {
              _partsSlide.status[_s?.status] = { count: 0, status: _s?.status };
            }
            if (
              staticState.partData[_deptSlide.deptNum][_deptSlide.assetType].status[_s.status] ===
              undefined
            ) {
              staticState.partData[_deptSlide.deptNum][_deptSlide.assetType].status[_s.status] = {
                count: 0,
                status: _s?.status,
              };
            }
            _partsSlide.status[_s?.status].count += _s?.count || 0;
            staticState.partData[_deptSlide.deptNum][_deptSlide.assetType].status[_s.status].count =
              _s?.count || 0;
          });
        } else if (_d === objKey?.MQTTDeptSumKey) {
          if (_sumObj[_deptSlide?.deptNum]) {
            _sumObj[_deptSlide?.deptNum].dataInfo[_deptSlide?.code] = _deptSlide?.value || '- -';
          }
        }
      });
    });

    setState({
      sumObj: { ...(_sumObj || {}) },
      siteDataSet: _siteDataSet,
      siteIDSet: _siteIDSet,
      partsDataSet: { ...(_partsDataSet || {}) },
    });
  };

  const addDate = (res = {}) => {
    let allSiteDataObj = state?.allSiteDataObj?.size
        ? new window.Map([...state.allSiteDataObj])
        : new window.Map(),
      allSiteIDObj = state?.allSiteIDObj?.size
        ? new window.Map([...state.allSiteIDObj])
        : new window.Map();
    _.map(Object.keys(res?.data) || [], (_d) => {
      allSiteIDObj.set(_d, { ...(res?.data[_d] || {}) });
      _.map(res?.data[_d]?.dataList || [], (_l) => {
        allSiteDataObj.set(_l?.assetInfo?.assetNum, { ...(_l || {}) });
      });
    });
    setState({
      allSiteDataObj,
      allSiteIDObj,
    });
  };

  useImperativeHandle(ref, () => {
    return {
      upData,
      setDeptSum,
      upScrollLoading,
      // mqttMessage,
      upDataObj,
      addDate,
    };
  });

  /**
   * 切换部件
   * @param obj
   * @param bool 是否清空选中状态
   */
  const choiceParts = (obj = {}, bool = false) => {
    const { activeParts, activeStatus, checkData } = state;
    const partsDataSet = _props?.response?.partsData || {};
    let activePartsObj = {};
    if (
      _props?.isShowImg &&
      _props?.disPlay !== 'all' &&
      (activeParts?.assetType === obj?.assetType ||
        (!obj?.assetType &&
          JSON.stringify(Object.keys(obj)) === JSON.stringify(Object.keys(partsDataSet))))
    ) {
      activePartsObj = { ...(partsDataSet || {}) };
    } else {
      activePartsObj = { ...(obj || {}) };
    }
    setState({
      activeParts: activePartsObj || {},
    });
    if (checkData?.assetInfo?.assetNum) {
      _props?.equipmentData && _props?.equipmentData();
    }
    if (bool) return;
    let _activeStatus = activeStatus ? new window.Map([...activeStatus]) : new window.Map();
    setState({
      checkData: {},
      clickObj: {},
      siteIDSet: new window.Map(),
      siteDataSet: new window.Map(),
      sumObj: {},
      activeStatus: _activeStatus.clear(),
    });

    // 筛选完之后，从新请求数据
    _props?.upSiteRes({ activeParts: { ...activePartsObj }, _activeStatus });
  };

  // 只处理筛选数据
  const _onInit = async () => {
    const res = _props?.response || {};
    const partsDataSet =
      (Object.values(res?.partsData) || []).sort((a, b) => a?.sort - b?.sort) || [];
    let activeParts = {};

    if (_props?.isShowImg && _props?.disPlay !== 'all') {
      _.map(partsDataSet || [], (_t) => {
        activeParts[_t?.code] = { ...(_t || {}) };
      });
    } else {
      activeParts = { ...(partsDataSet[0] || {}) };
    }
    setState({
      partsDataSet: res?.partsData || {},
      activeParts,
    });
    choiceParts(activeParts);
  };

  useMount(() => {
    _onInit();
  });

  useEffect(() => {
    setState({
      siteSingleIds: _props?.response?.siteSingleIds || {},
    });
  }, [_props?.response?.siteSingleIds]);

  // 重置虚拟列表
  const clearCache = () => {
    cache?.clearAll();
    VListRef?.current?.recomputeRowHeights();
  };

  // 监听页面变化，重新渲染虚拟列表
  useEffect(() => {
    clearCache();
  }, [size, state.activeParts, state.activeStatus]);

  // 监听虚拟列表，当获取到ref的时候滚动1px获取滚动区域的高
  useEffect(() => {
    if (_props?.disPlay !== 'all') return;
    _scrollToPos();
  }, [VListRef?.current]);

  // // 上拉加载、更新页面展示数据
  // useEffect(() => {
  //   setFilterData();
  // }, [state.siteIDSet]);

  /**
   * 切换部件内的状态
   * @param s 状态信息
   * @param v 部件信息
   */
  const statusChoice = async (s = {}, v = {}) => {
    const { activeParts, activeStatus, checkData } = state;
    let _activeStatus = activeStatus ? new window.Map([...activeStatus]) : new window.Map();
    if (activeParts?.assetType !== v?.assetType || '') {
      await choiceParts(v, true);
      _activeStatus.clear();
    }
    if (checkData?.assetInfo?.assetNum) {
      _props?.equipmentData && _props?.equipmentData();
    }
    if (_activeStatus?.has(s?.status)) {
      _activeStatus.delete(s?.status);
    } else {
      _activeStatus.set(s?.status, { ...s });
    }
    setState({
      checkData: {},
      clickObj: {},
      siteIDSet: new window.Map(),
      sumObj: {},
      siteDataSet: new window.Map(),
      activeStatus: _activeStatus,
    });
    // 筛选完之后，从新请求数据
    _props?.upSiteRes({ activeParts: { ...v }, _activeStatus });
  };

  // 全场展开收起
  const onAway = (s = {}, ind = 0) => {
    cache?.clear(ind);
    VListRef?.current?.recomputeRowHeights();
    let siteIDSet = state.siteIDSet?.size
      ? new window.Map([...state?.siteIDSet])
      : new window.Map();
    let isHasDept = siteIDSet.get(s?.deptNum);
    if (_props?.deptInfo?.projectType === '风电') {
      isHasDept.treeData[s?.code].isAway = !isHasDept?.treeData[s?.code]?.isAway;
      siteIDSet.set(s?.deptNum, { ...(isHasDept || {}) });
    } else {
      siteIDSet.set(s?.deptNum, { ...(isHasDept || {}), isAway: !isHasDept?.isAway });
    }
    setState({
      siteIDSet,
    });
  };

  // 单场展开收起
  const onSingleAway = (s = {}, ind = 0) => {
    cache?.clear(ind);
    VListRef?.current?.recomputeRowHeights();
    let siteSingleIds = { ...(state.siteSingleIds || {}) };
    const isHasDept = state.siteSingleIds[s?.systemType];
    siteSingleIds[s?.systemType] = { ...(isHasDept || {}), isAway: !isHasDept?.isAway };
    setState({
      siteSingleIds,
    });
  };

  // 设备单击
  const handelTab = (obj = {}) => {
    const { slide = {} } = obj;
    const { checkData } = state,
      assetNum = slide?.assetInfo?.assetNum || obj?.assetNum || '';
    let _assetNum = checkData?.assetInfo?.assetNum === assetNum;
    let _slide = _assetNum ? {} : obj?.assetNum ? obj : slide || {};
    setState({
      checkData: _slide,
    });
    _props?.equipmentData &&
      _props?.equipmentData({
        slide: !_assetNum ? { ..._slide } : {},
        deptInfo:
          Object.keys(state.sumObj || {})?.length === 1
            ? state.sumObj[slide?.assetInfo?.deptNum] || {}
            : _assetNum
            ? {}
            : state.sumObj[slide?.assetInfo?.deptNum] || {},
      });
  };

  // 设备双击
  const handelDoubleTab = async (obj = {}) => {
    const { slide, deptInfo = {} } = obj;
    const { checkData } = state,
      assetInfo = slide?.assetInfo ? slide?.assetInfo || {} : obj?.assetInfo || {},
      { assetName = '', assetType = '', assetNum = '' } = assetInfo;
    let _assetNum = checkData?.assetInfo?.assetNum === assetNum;
    let _slide = _assetNum ? {} : slide || {};
    if (!_assetNum) {
      setState({
        checkData: _slide,
      });
      _props?.equipmentData &&
        _props?.equipmentData({
          slide: !_assetNum ? { ...slide } : {},
          deptInfo:
            Object.keys(state.sumObj || {})?.length === 1
              ? state.sumObj[slide?.assetInfo?.deptNum] || {}
              : _assetNum
              ? {}
              : state.sumObj[slide?.assetInfo?.deptNum] || {},
        });
      _props.dispatch({
        type: 'PhotovoltaicTVMqtt/onChangeData', //dva存进首页选中的设备数据
        payload: {
          firstEquipment: assetInfo,
        },
      });
    }
    let crumbsArr, firstParent;
    if (!_assetNum) {
      //根据场站类型获取url接口前缀
      const response = await getChildAsset(STATION_URL_ENUM[_props.stationType], {
        assetNum,
        systemType: assetType,
        viewId: 1,
      });
      firstParent = (response?.parentMessage?.length && response?.parentMessage[0].assetName) || ''; //第一个父级

      crumbsArr = response?.parentMessage?.length
        ? _.map(response?.parentMessage, (item) => ({
            name: item.assetName,
            id: item.assetNum,
            data: item,
          }))
        : [];
    }
    hocModal.show(
      {
        title: `${deptInfo?.deptNumDesc || ''}#${firstParent || assetName}`,
        closeIcon: ImageRes.close,
        crumbsColor: _props.crumbsColor || '',
        type: 'realTime',
        paramData: {},
        stationType: STATION_URL_ENUM[_props.stationType],
        firstEquipment: crumbsArr?.length > 1 ? crumbsArr[0]?.data : assetInfo,
        crumbsArr: !crumbsArr?.length
          ? []
          : crumbsArr?.length > 2
          ? crumbsArr.slice(1)
          : crumbsArr.slice(crumbsArr.length - 1) || [],
        fanSlide: {
          deviceKey: 'equipmentFan',
          fanId: assetNum,
          operateKey: 'DeptView',
        },
        _eventSelectData: {
          eventState: 'notEliminated',
          eventType: 'fault',
          assetNum: assetNum,
        },
        _otherParams: { deptNum: obj?.deptInfo?.deptNum || obj?.deptNum || '' },
        _props: {
          pageType: 'tabs',
          id: '',
          realState: state?.clickObj?.assetInfo?.realState || '',
          state: state?.clickObj?.assetInfo?.state || '',
          dicUrl: '/new-control/secondary/asset',
        },
        displaySelectList: ['EventType', 'SecondaryHeadState', 'time'],
      },
      deptInfo?.projectType === '光伏' ? _props.modalCom : _props?.fanModalCom,
    );
  };

  const tdClick = (val = {}) => {
    const _col = val?.column?.code,
      _row = val?.rowIndex;
    handelTab({ slide: { ...(val?.row || {}), assetInfo: { ...(val?.assetInfo || {}) } } });
    if (
      _row === state?.clickObj?.row &&
      _col === state?.clickObj?.col &&
      val?.assetInfo?.deptNum === state?.clickObj?.deptNum
    ) {
      setState({
        clickObj: {},
      });
      return;
    }
    let _clickObj = { ...(state.clickObj || {}) };

    _clickObj.col = _col;
    _clickObj.row = _row;
    _clickObj.deptNum = val?.assetInfo?.deptNum || '';
    setState({
      clickObj: { ...(_clickObj || {}) },
    });
  };
  const pushFan = (slide = {}) => {
    if (!slide?.deptNum) return;
    OnHistory({
      path:
        slide?.projectType === '光伏' ? '/photovoltaic/crystalBall' : '/photovoltaic/Centralized',
      params: {
        [slide?.projectType === '光伏' ? 'deptNum' : 'qid']: slide?.deptNum || '',
      },
      openType: 1,
    });
  };
  const { run } = useDebounceFn(
    (data) => {
      pushFan(data);
    },
    {
      wait: 800,
      leading: true,
      trailing: false,
    },
  );
  // 筛选条件
  const renderParts = () => {
    const { partsDataSet, activeParts, activeStatus } = state;
    const partsDataList = (Object.values({ ...(partsDataSet || {}) }) || [])?.sort(
      (a, b) => a?.sort - b?.sort,
    );

    return (
      <div className={styles.draughtWrap_partsCon}>
        <div
          className={`${styles.draughtWrap_partsCon_box} ${
            _props?.pagesType === 'energyScreen' ? styles.draughtWrap_partsCon_linebox : ''
          }`}
        >
          {_.map(partsDataList, (_val, _ind) => {
            return (
              <div className={styles.draughtWrap_partsCon_slide} key={_val?.assetType || _ind}>
                <div className={styles.pps_parts}>
                  <div
                    className={`
                      ${styles.pps_parts_name}
                      ${
                        activeParts?.assetType === _val?.assetType ||
                        JSON.stringify(Object.keys(activeParts)) ===
                          JSON.stringify(Object.keys(partsDataSet))
                          ? styles.pps_parts_nameActived
                          : ''
                      }
                      ${!_props?.isChoice ? styles.pps_parts_noActived : ''}
                    `}
                    onClick={() => {
                      if (!_props?.isChoice) return;
                      choiceParts(_val);
                    }}
                  >
                    {_val?.assetTypeDesc || ''}
                  </div>
                  <div className={styles.pps_parts_num}>({_val?.count || 0})</div>
                </div>
                <div className={styles.pps_status}>
                  {_.map(Object.keys({ ...(_val?.status || {}) }) || [], (_s, _i) => {
                    const _slide = _val?.status[_s],
                      _enums = EQUIPMENT_STATUS_INFO[_slide?.status];
                    return (
                      <div
                        className={`
                            ${styles.pps_status_slide}
                            ${!_props?.isChoice ? styles.pps_status_noActived : ''}
                          `}
                        key={_i}
                        style={{
                          background:
                            activeParts?.assetType === _val?.assetType &&
                            activeStatus?.has(_slide?.status)
                              ? `${_enums?.statusColor}50` || ''
                              : '',
                        }}
                        onClick={() => {
                          if (!_props?.isChoice) return;
                          statusChoice(_slide, _val);
                        }}
                      >
                        <i
                          className={styles.pss_circular}
                          style={{
                            background: _enums?.statusColor || '',
                          }}
                        />
                        <span>
                          {_val?.assetType === 'G' && _slide?.status === 'run'
                            ? '发电运行'
                            : _enums?.name || ''}{' '}
                          {_slide?.count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 每一个场
  const renderRow = (obj) => {
    const { index, key, parent, style, isVisible } = obj;
    const { siteDataSet, siteIDSet, activeParts, checkData, sumObj } = state;
    const _slide = [...(siteIDSet.values() || [])][index] || {},
      { height, width } = itemSize({ ...(size || {}), oW: 210, ...(_props?.itemSize || {}) }),
      isGroup = activeParts?.assetType === 'GROUP_STRING';
    const {
      isAway = true,
      list = new window.Map(),
      deptNumDesc = '',
      deptNum = '',
      tableColumns = [],
      tableData = [],
    } = _slide;
    if (isVisible && !staticState.weatherInformationList.includes(deptNum)) {
      staticState.weatherInformationList.push(deptNum);
    }
    const disableDept = _props.disableDept ?? true;
    return (
      <VCellMeasurer cache={cache} columnIndex={0} key={key} parent={parent} rowIndex={index}>
        {({ measure, registerChild }) => (
          <div
            className={styles.draughtWrap_siteCon_slide}
            ref={registerChild}
            style={style}
            onLoad={measure}
          >
            <div className={styles.pss_header}>
              <div className={styles.pss_header_left}>
                <span
                  className={`${styles.pss_header_title} ${
                    !disableDept ? styles.pss_header_title_disable : ''
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!disableDept) return;
                    run(_slide);
                  }}
                >
                  {deptNumDesc || ''}
                </span>
                <span
                  className={styles.pss_header_away}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAway(_slide, index);
                  }}
                >
                  <i
                    className={`${isAway ? styles.pss_header_sq : styles.pss_header_zk} ${
                      styles.pss_header_icon
                    }`}
                  />
                  {isAway ? '收起' : '展开'}({(isGroup ? tableData?.length : list?.size) || 0})
                </span>
                <div className={styles.pss_header_sum}>
                  {_.map(sumObj[deptNum]?.modelInfo || [], (_s) => {
                    return (
                      <span className={styles.phs_inner} key={_s?.key}>
                        {_s?.name || ''}：
                        <span
                          className={`${styles.phs_inner_num} ${
                            _props?.pagesType === 'energyScreen' ? styles.phs_inner_screennum : ''
                          }`}
                        >
                          {sumObj[deptNum]?.dataInfo[_s?.key] || '- -'}
                        </span>
                        {_s?.unit || ''}
                      </span>
                    );
                  })}
                </div>
              </div>
              {_slide?.longitude &&
              _slide?.latitude &&
              staticState.weatherInformationList.includes(deptNum) ? (
                <div className={styles.weatherInformation}>
                  <WeatherInformation stationInf={_slide} />
                </div>
              ) : null}
            </div>
            {isAway ? (
              <div className={styles.pss_siteCon}>
                {isGroup ? (
                  <StringTable
                    tableColumns={tableColumns}
                    tableData={tableData}
                    handelTab={handelTab}
                    checkData={checkData}
                    size={size}
                    tdClick={tdClick}
                    clickObj={state?.clickObj || {}}
                    {..._props}
                  />
                ) : (
                  _.map([...(list.values() || [])] || [], (l, _i) => {
                    const siteSlide = siteDataSet.get(l) || {};
                    let itemData = {},
                      modelInfo = {};
                    if (siteSlide?.assetInfo?.assetType === 'G') {
                      let array =
                        siteSlide.assetInfo?.eventInfo?.map((n) => {
                          //获取单个风机有哪些事件类型
                          draught._onChangeNumber(n.eventType); //计算风机事件维度下的数量
                          return n.eventType;
                        }) || [];
                      //获取属性展示
                      if (siteSlide?.modelInfo?.length) {
                        _.forEach(siteSlide?.modelInfo, (n) => {
                          modelInfo[n.key] = { ...n };
                        });
                      }
                      itemData = {
                        ...siteSlide,
                        ...(siteSlide?.assetInfo || {}),
                        type: 'G',
                        eventInfo: draught.onEventSort(siteSlide?.assetInfo?.eventInfo || []),
                        iconEvent: draught.onIconSort(_.uniq(array)),
                        modelInfo: { ...modelInfo },
                        state: siteSlide?.assetInfo?.status || 'run',
                        name: siteSlide?.assetInfo?.assetName || '',
                        WT2: siteSlide?.assetInfo?.wind_speed || '',
                        WT51: siteSlide?.assetInfo?.active_power || '',
                        realState: siteSlide?.assetInfo?.statusDesc || '',
                      };
                    }
                    return Object.keys({ ...(siteSlide || {}) })?.length ? (
                      siteSlide?.assetInfo?.assetType === 'G' ? (
                        <ModSingel
                          key={_i}
                          handelDoubleTab={handelDoubleTab}
                          val={itemData}
                          handelTab={handelTab}
                          height={height + 6}
                          width={width}
                          singelShow={checkData?.assetInfo?.assetNum}
                        />
                      ) : (
                        <Equipment
                          key={_i}
                          val={siteSlide}
                          height={height}
                          width={width}
                          handelDoubleTab={handelDoubleTab}
                          handelTab={handelTab}
                          singelShow={checkData}
                          dept={_slide}
                          parts={activeParts}
                          {..._props}
                        />
                      )
                    ) : null;
                  })
                )}
              </div>
            ) : null}
            {index === siteIDSet?.size - 1 && state.scrollLoading && _props?.disPlay !== 'all' ? (
              <div className={styles.spin_box}>
                <Spin className={styles.spin} />
              </div>
            ) : null}
          </div>
        )}
      </VCellMeasurer>
    );
  };

  const renderJiDianXianLu = (obj = {}) => {
    const { checkData, siteIDSet, siteDataSet, sumObj } = state;
    const { index, key, parent, style } = obj;
    const slide = [...(siteIDSet.values() || [])][index] || {};
    const { height, width } = itemSize({ ...(size || {}), oW: 210, ...(_props?.itemSize || {}) });
    return (
      <VCellMeasurer cache={cache} columnIndex={0} key={key} parent={parent} rowIndex={index}>
        {({ measure, registerChild }) => (
          <div
            className={styles.draughtWrap_siteCon_slide}
            ref={registerChild}
            style={style}
            onLoad={measure}
          >
            {Object.values(slide?.treeData || {}).map((_t) => {
              return (
                <div key={_t?.code} className={styles.dss_slide}>
                  <div className={styles.dss_slide_header}>
                    <span className={styles.dsh_title}>{_t?.name || ''}</span>
                    <span className={styles.pss_header_away} onClick={() => onAway(_t, index)}>
                      <i
                        className={`${_t?.isAway ? styles.pss_header_sq : styles.pss_header_zk} ${
                          styles.pss_header_icon
                        }`}
                      />
                      {_t?.isAway ? '收起' : '展开'}({_t?.children?.length || 0})
                    </span>
                    <div className={styles.pss_header_sum}>
                      {_.map(sumObj[_t?.deptNum]?.modelInfo || [], (_s) => {
                        return (
                          <span className={styles.phs_inner} key={_s?.key}>
                            {_s?.name || ''}：
                            <span
                              className={`${styles.phs_inner_num} ${
                                _props?.pagesType === 'energyScreen'
                                  ? styles.phs_inner_screennum
                                  : ''
                              }`}
                            >
                              {(sumObj[_t?.deptNum]?.treeData[_t?.code] &&
                                getDecimals(
                                  sumObj[_t?.deptNum]?.treeData[_t?.code][_s?.key],
                                  100,
                                )) ||
                                '- -'}
                            </span>
                            {_s?.unit || ''}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <div className={styles.dss_slide_asset}>
                    {_t?.isAway ? (
                      <div className={styles.pss_siteCon}>
                        {_.map(_t?.children || [], (l, _i) => {
                          const siteSlide = siteDataSet.get(l) || {};
                          let modelInfo = {};
                          let array =
                            siteSlide.assetInfo?.eventInfo?.map((n) => {
                              //获取单个风机有哪些事件类型
                              draught._onChangeNumber(n.eventType); //计算风机事件维度下的数量
                              return n.eventType;
                            }) || [];
                          //获取属性展示
                          if (siteSlide?.modelInfo?.length) {
                            _.forEach(siteSlide?.modelInfo, (n) => {
                              modelInfo[n.key] = { ...n };
                            });
                          }
                          const itemData = {
                            ...siteSlide,
                            ...(siteSlide?.assetInfo || {}),
                            type: 'G',
                            eventInfo: draught.onEventSort(siteSlide?.assetInfo?.eventInfo || []),
                            iconEvent: draught.onIconSort(_.uniq(array)),
                            modelInfo: { ...modelInfo },
                            state: siteSlide?.assetInfo?.status || 'run',
                            name: siteSlide?.assetInfo?.assetName || '',
                            WT2: siteSlide?.assetInfo?.wind_speed || '',
                            WT51: siteSlide?.assetInfo?.active_power || '',
                            realState: siteSlide?.assetInfo?.statusDesc || '',
                          };
                          return Object.keys({ ...(siteSlide || {}) })?.length ? (
                            <ModSingel
                              key={_i}
                              handelDoubleTab={handelDoubleTab}
                              val={itemData}
                              handelTab={handelTab}
                              height={height + 6}
                              width={width}
                              singelShow={checkData?.assetInfo?.assetNum}
                            />
                          ) : null;
                        })}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </VCellMeasurer>
    );
  };

  const renderSingleDept = (obj) => {
    const { activeParts, checkData, sumObj, siteIDSet } = state;
    const { siteSingleData } = _props?.response,
      { index, key, parent, style } = obj,
      _equipmentSlide = {
        ...(state.siteSingleIds[Object.keys(state.siteSingleIds)[index]] || {}),
        deptNumDesc: [...(siteIDSet.values() || [])][index]?.deptNumDesc || '',
      },
      { systemType, isAway, ids, longitude, latitude, deptNum } = _equipmentSlide,
      { height, width } = itemSize({ ...(size || {}), oW: 210, ...(_props?.itemSize || {}) });
    return (
      <VCellMeasurer cache={cache} columnIndex={0} key={key} parent={parent} rowIndex={index}>
        {({ measure, registerChild }) => (
          <div
            className={styles.draughtWrap_siteCon_slide}
            ref={registerChild}
            style={style}
            onLoad={measure}
          >
            <div className={styles.pss_header}>
              <div className={styles.pss_header_left}>
                <span className={styles.pss_header_title}>
                  {EQUIMENT_ENUM_IMG[systemType]?.name || ''}
                </span>
                <span
                  className={styles.pss_header_away}
                  onClick={() => onSingleAway(_equipmentSlide, index)}
                >
                  <i
                    className={`${isAway ? styles.pss_header_sq : styles.pss_header_zk} ${
                      styles.pss_header_icon
                    }`}
                  />
                  {isAway ? '收起' : '展开'}({ids?.length || 0})
                </span>
                <div className={styles.pss_header_sum}>
                  {_.map(sumObj[deptNum]?.modelInfo || [], (_s) => {
                    return (
                      <span className={styles.phs_inner} key={_s?.key}>
                        {_s?.name || ''}：
                        <span className={styles.phs_inner_num}>
                          {sumObj[deptNum]?.dataInfo[_s?.key] || '- -'}
                        </span>
                        {_s?.unit || ''}
                      </span>
                    );
                  })}
                </div>
              </div>
              {longitude && latitude && staticState.weatherInformationList.includes(deptNum) ? (
                <div className={styles.weatherInformation}>
                  <WeatherInformation stationInf={_equipmentSlide} />
                </div>
              ) : null}
            </div>
            {isAway ? (
              <div className={styles.pss_siteCon}>
                {_.map(ids || [], (l, _i) => {
                  const siteSlide = siteSingleData[l] || {};
                  return Object.keys({ ...(siteSlide || {}) })?.length ? (
                    <Equipment
                      key={_i}
                      val={siteSlide}
                      height={height}
                      width={width}
                      handelDoubleTab={handelDoubleTab}
                      handelTab={handelTab}
                      singelShow={checkData}
                      dept={_equipmentSlide}
                      parts={activeParts}
                      {..._props}
                    />
                  ) : null;
                })}
              </div>
            ) : null}
          </div>
        )}
      </VCellMeasurer>
    );
  };

  return (
    <div className={styles.draughtWrap}>
      {renderParts()}
      <div ref={boxRef} className={styles.draughtWrap_siteCon} id={'tooltip'}>
        {_props?.siteLoading ? (
          <Spin className={styles.draughtWrap_siteCon_spin} />
        ) : state.siteIDSet?.size || Object.keys(state?.siteSingleIds || {})?.length ? (
          <VList
            overscanRowCount={3}
            className={styles.BodyGrid}
            height={size?.height || 0}
            width={size?.width || 0}
            ref={VListRef}
            rowHeight={cache.rowHeight}
            deferredMeasurementCache={cache}
            rowCount={
              _props?.isShowImg &&
              _props?.disPlay !== 'all' &&
              JSON.stringify(Object.keys(state.activeParts)) ===
                JSON.stringify(Object.keys(state.partsDataSet))
                ? Object.keys(_props?.response?.siteSingleIds)?.length
                : state.siteIDSet?.size
            }
            rowRenderer={
              _props?.deptInfo?.projectType === '风电'
                ? renderJiDianXianLu
                : _props?.isShowImg &&
                  _props?.disPlay !== 'all' &&
                  JSON.stringify(Object.keys(state.activeParts)) ===
                    JSON.stringify(Object.keys(state.partsDataSet))
                ? renderSingleDept
                : renderRow
            }
            onScroll={(obj) => {
              if (_props?.disPlay !== 'all' || obj?.scrollHeight < obj?.clientHeight) return;
              staticState.scrollObj = { ...(obj || {}) };
              scrollChange();
              // if (JSON.stringify(obj) !== JSON.stringify(state.scrollObj)) {
              // }
            }}
          />
        ) : (
          <Empty
            isBorder={false}
            isLight={true}
            icon={ImageRes.work_empty}
            description={'暂无数据'}
          />
        )}
      </div>
    </div>
  );
});

export default connect(
  ({ PhotovoltaicTV }) => ({
    partData: PhotovoltaicTV?.partData || {},
    stationType: PhotovoltaicTV.stationType || '',
    disPlay: PhotovoltaicTV.disPlay || '',
  }),
  null,
  null,
  { forwardRef: true },
)(MatrixView);
