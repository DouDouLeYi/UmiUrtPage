import React, { useReducer, useState, Fragment } from 'react';
import PropTypes from 'prop-types';
import { useTReducer, MATRIX_FAN_OPERATE_ENUM, ACTION_ENUM, _MQTT_LIST_ } from './helper';
import { useMount, useSize, useUnmount, useSetState, useDebounceFn } from 'ahooks';
import {
  EVENT_ENUM,
  OPERATE_ENUM,
  STATIC_PARAMS,
  CONTROL_EVENT_ENUM,
} from '@/pages/Centralized/helper';
import { clientMqtt, clearMqtt } from '@/pages/helper';
import { itemSize } from '../helper';
import { draught } from '../draught';
import Header from './Header';
import ModSingel from '../components/modSingel';
import MartBody from '../components/MartBody';
import { CONTROL_TYPE } from '@/pages/Centralized/AirForce/helper';
import Empty from '#/components/Empty/index';
import { ImageRes } from '@/assets/img/control/index';
import styles from './index.less';
import { MOLD_MODAL_ENUM } from '../helper';
import hocModal from '@/components/ModalHoc';
import emitter from '#/utils/events';
import { getMatrixData } from '@/services/centralized';
import { HttpCode } from '#/utils/contacts';
import { mqttCentre } from '#/utils/mqttCentre';
import { EVENT_TYPE_KEY } from '@/pages/Centralized/AirForce/components/EventFlow/helper';
import FanDetail from '@/pages/Centralized/AirForce/components/FanDetail';
import BoosterStationModal from '@/pages/Centralized/AirForce/components/BoosterStationModal';

const _quad_ = 'FanMatrix';
const TRDraught = (props) => {
  const { isFit = true, dataList, globalProps } = props;
  const { dataObj, quantumObj, filterLineList } = draught;
  const [flag, setFlag] = useSetState(1);
  const [store, dispatch] = useReducer(useTReducer, {
    viewType: MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE,
    tectonicRecTangle: [],
    tectonicLine: [],
    isFist: true,
    selectAsset: '',
    filterArray: draught?.filterArr || [],
    isSelect: undefined, //判断是否点击头部筛选了
  });

  const [showEnum, setShowEnum] = useState(() => {
    return filterLineList.reduce((start, val) => {
      start[val.type] = true;
      return start;
    }, {});
  });

  const boxRef = React.useRef();
  const size = useSize(boxRef);
  const { run } = useDebounceFn(
    () => {
      setFlag(Math.max(100, flag + 1));
      emitter.emit('fanMatrixMqtt');
    },
    {
      wait: 500,
    },
  );

  const _clientMessage = (_data, key) => {
    if (draught.spinLoding) return;
    draught.onMqttChange(_data, key, () => {
      run();
    });
  };

  const monitorMqtt = () => {
    clientMqtt({
      list: _MQTT_LIST_,
      deptNum: globalProps?.deptNum,
      callBack: _clientMessage,
      prefix: 'FanMatrix',
    });
  };

  useMount(async () => {
    draught.clear(); //清空数据
    await draught.initDate(dataList); //存储数据
    await draught.onLoading(false);
    dispatch({
      type: ACTION_ENUM.ACTION_ON_INIT,
    });
    monitorMqtt();
    mqttCentre.subscribeReconnect(`${_quad_}Reconnect`, async () => {
      let params = {
        code: 'DeptConsoleCode',
        deptNum: globalProps?.deptNum || '',
        viewId: globalProps?.id || '',
      };
      const res = await getMatrixData(params);
      if (res && res.statusCode === HttpCode.SUCCESS) {
        await draught.refreshData(res?.data || [], () => {
          run();
        }); //更新数据
      }
    });
    setTimeout(() => {
      props.getViewType({ viewType: store.viewType || '', boxRef: boxRef || null });
    }, 1000);
  }, []);

  useUnmount(() => {
    clearMqtt({ list: _MQTT_LIST_, deptNum: globalProps?.deptNum, prefix: 'FanMatrix' });
    mqttCentre.unsubscribeReconnect(`${_quad_}Reconnect`);
  });

  const handelDoubleTab = (cur) => {
    const { assetNum, state, realState, eventInfo, name, type = '' } = cur;
    const _isG = type === CONTROL_TYPE.G.key;

    let xdyx = (eventInfo || []).some((_t) => _t?.eventType === EVENT_ENUM.ENUM_XDYX);
    hocModal.show(
      {
        title: _isG ? `${name || ''}风机` : '升压站',
        fanSlide: {
          deviceKey: type && CONTROL_TYPE[type]?.enum,
          fanId: assetNum,
          limitRun: xdyx,
          operateKey: OPERATE_ENUM.OPERATE_STATION,
          xdyx,
        },
        type: 'realTime',
        _eventSelectData: {
          eventState: STATIC_PARAMS.STATIC_NOTELIMINATED,
          eventType: CONTROL_EVENT_ENUM.FaultEn,
          assetNum: assetNum,
        },
        _otherParams: { deptNum: globalProps?.deptNum || '' },
        _props: {
          pageType: 'tabs',
          id: '',
          realState: realState || '',
          state: state || '',
          dicUrl: '/new-control/secondary/asset',
        },
        displaySelectList: [
          EVENT_TYPE_KEY.SECONDARY_HEAD_TYPE,
          EVENT_TYPE_KEY.SECONDARY_HEAD_STATE,
          EVENT_TYPE_KEY.TIME,
        ],
      },
      _isG ? FanDetail : BoosterStationModal,
    );
  };

  //单个风机点击
  const handelTab = (val) => {
    let xdyx = (val?.eventInfo || []).some((_t) => _t?.eventType === EVENT_ENUM.ENUM_XDYX);
    let param =
      val?.assetNum === store.selectAsset
        ? {}
        : {
            operateKey: OPERATE_ENUM.OPERATE_FAN_MATRIX,
            deviceKey: val?.type && CONTROL_TYPE[val?.type]?.enum,
            fanId: val?.assetNum || '',
            xdyx,
          };
    draught.clickAsset = param.fanId || '';
    dispatch({
      type: ACTION_ENUM.ACTION_SELECT,
      data: param?.fanId || '',
    });
    props?.changeStatus && props.changeStatus(param);
    props.getViewType({
      viewType: Object.keys(param)?.length
        ? ''
        : MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE,
      boxRef: boxRef || null,
    });
  };

  const showFun = (val) => {
    //展开收起
    const _obj = { ...showEnum };
    _obj[val.type] = _obj[val.type] === undefined ? false : !_obj[val.type];
    setShowEnum(_obj);
  };

  //矩阵列表渲染
  const tanglerRender = (s) => {
    if (!s) return null;
    draught.onChangeSize(s);
    const { height, width } = itemSize(s);
    const { filterRectangleList } = draught;
    if (store.viewType === MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE) {
      if (filterRectangleList.length === 0)
        return (
          <Empty
            isLight={true}
            isBorder={false}
            icon={ImageRes.work_empty}
            description="暂无数据"
          />
        );
      return filterRectangleList.map((val, index) => {
        const itemData = dataObj.get(val);
        return (
          <Fragment key={index}>
            <ModSingel
              val={itemData}
              height={height}
              width={width}
              handelDoubleTab={handelDoubleTab}
              key={val}
              handelTab={handelTab}
              singelShow={store.selectAsset}
            />
          </Fragment>
        );
      });
    } else {
      return (
        <MartBody
          arr={draught?.filterLineList}
          showFun={showFun}
          showEnum={showEnum}
          handelDoubleTab={handelDoubleTab}
          height={itemSize(size).height}
          width={itemSize(size).width}
          handelTab={handelTab}
          singelShow={store.selectAsset}
          isSelect={store.isSelect}
        />
      );
    }
  };
  const onChange = (type, data, _num) => {
    //筛选事件
    if (type === 'viewType') {
      dispatch({
        type: ACTION_ENUM.ACTION_OPERATE,
        data: data,
      });
      setTimeout(() => {
        props.getViewType({ viewType: data, boxRef: boxRef || null });
      }, 500);
    } else if (type === 'event' || type === 'state') {
      if (!_num) return;
      let array = store.filterArray.includes(data) ? [] : [data];
      draught.filterStructure(type, array);
      store.selectAsset.length > 0 && props?.changeStatus && props.changeStatus({});
      dispatch({
        type: ACTION_ENUM.ACTION_FILTER,
        data: array,
      });
      setTimeout(() => {
        props.getViewType({
          viewType:
            store.viewType === MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE
              ? MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE
              : '',
          boxRef: boxRef || null,
        });
      }, 500);
    }
  };
  /**
   * @param {string} _type 点击头部筛选弹出不同弹框功能
   */
  const handelNum = (_type) => {
    let { param } = MOLD_MODAL_ENUM[_type];
    hocModal.show(
      {
        ...(param?.param || {}),
        _otherParams: { deptNum: globalProps?.deptNum || '' },
      },
      param?.comp,
    );
  };
  return (
    <div className={`${styles.container} ${isFit ? styles.fit : ''}`}>
      {store.isFist || !size ? null : (
        <Header
          totalNumber={dataList.length}
          handelNum={handelNum}
          width={size?.width || 800}
          onChange={onChange}
          dataObj={quantumObj}
          selectArray={store.filterArray}
          viewType={store.viewType}
        />
      )}
      <div className={styles.draught_container} ref={boxRef}>
        <div className={styles.draught_wrap}>{!store.isFist && size && tanglerRender(size)}</div>
      </div>
    </div>
  );
};

TRDraught.propTypes = {
  isFit: PropTypes.bool,
  dataList: PropTypes.array,
  changeStatus: PropTypes.func,
  globalProps: PropTypes.object,
  getViewType: PropTypes.func,
};
export default TRDraught;
