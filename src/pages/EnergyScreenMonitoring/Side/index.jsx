import React, { useEffect, forwardRef, useImperativeHandle } from 'react';
import _ from 'lodash';
import moment from 'moment';
import { Spin } from 'antd';
import { useReactive, useUnmount } from 'ahooks';
import { connect } from 'dva';
import JKEmpty from '@/components/JKEmpty';
import hocModal from '@/components/ModalHoc';
import SidebarSecondLevel from '../components/SidebarSecondLevel';
import EquipmentSecondLevel from '../components/EquipmentSecondLevel';
import SlideInModal from '@/pages/Centralized/components/SlideIn';
import AlertFloat from '@/pages/EnergyScreenMonitoring/components/AlertFloat';
import { voice } from '@/utils/NewVoice';
import { isArray, omit, map } from 'lodash';
import { HttpCode } from '#/utils/contacts';
import { ImageRes } from '@/assets/img/control/index';
import { OPTION_LIST, WIDGET_SIDE, TITLE_ENUM, OPTION_ENUM } from './helper';
import { POSITION_TYPE } from '@/pages/Centralized/components/SlideIn';
import { URL_REQUEST_ENUM, clientMqtt, clearMqtt, STATION_URL_ENUM } from '@/pages/helper';
import { getStationSide, getEquipmentSide } from '@/services/monitoring';
import styles from './style.less';
import { useStaticState } from '#/utils/trHooks';

const RightSidebar = forwardRef(
  (
    { checkDeptList, dispatch, firstEquipment, deptList, disPlay, stationType, menuCode, initDis },
    ref,
  ) => {
    /**
     *
     * @param deptViewType //右侧边栏切换
     * @param modalTitle //给二级弹窗传的数据
     * @param paramData //给二级弹窗传的数据
     * @param requestData //右侧边栏请求下来的数据
     * @param equipmentData //单个设备数据
     *
     */

    const state = useReactive({
      deptViewType: OPTION_ENUM.ENUM_ENERGY,
      modalTitle: '',
      paramData: { energyStoragWorkType: 'fault', eliminateStatus: 'notEliminated' },
      requestData: {},
      loading: true,
      equipmentData: {},
      errorMsg: '',
      voiceArr: [],
      faultObj: {},
      faultModal: true,
    });

    const staticData = useStaticState({
      prefix: 'screenSideAlert',
      mqttList: [],
    });

    const changeFaultModal = () => {
      SlideInModal.dismiss();
      let { faultObj, voiceArr } = state;
      _.map(Object.keys(faultObj) || [], (id) => {
        if (voiceArr.indexOf(id) !== -1) {
          delete faultObj[id];
        }
      });
      state.faultModal = !state.faultModal;
      state.faultObj = faultObj;
      state.voiceArr = [];
    };

    const voiceCallBack = async (cur = {}) => {
      let { voiceArr, faultObj } = state;
      if (cur?.id && faultObj[cur.id] && !voiceArr.includes(cur.id)) {
        voiceArr.push(cur.id);
      }
      state.voiceArr = voiceArr;
      let faultData = voiceArr.map((n) => {
        const _slide = { ...(faultObj[n] || {}) };
        return {
          ..._slide,
          createAt: _slide?.createTime || [],
          content: _slide?.description || '',
          alertClassify: _slide?.alertClassify || '',
        };
      });

      await SlideInModal.show(
        {
          deptNum: cur?.deptNum || '',
          changeFaultModal: changeFaultModal,
          data: faultData.reverse(),
          positionType: POSITION_TYPE.BOTTOM,
          duration: 1000,
          title: '告警',
          showName: false,
        },
        AlertFloat,
      );
    };

    const voiceStr = (n) => {
      return `${moment(n?.createTime || moment().valueOf).format('YYYY-MM-DD HH:mm:ss')} ${
        n?.assetName ?? ''
      }：${n?.description ?? ''}${Number(n?.actived) ? '动作' : '复归'}`;
    };

    // mqtt数据
    const _clientMessage = async (res, key = '', topic = '') => {
      let obj = { ...(state.faultObj || {}) },
        voiceArr = [];
      // 故障弹框
      if (topic === 'alertMessage' && res instanceof Array) {
        _.map(res || [], (_d) => {
          if (Number(_d?.popup ?? 0) === 0 || _d?.eliminateStatus === 'eliminate') return;
          if (checkDeptList.includes(_d?.deptNum)) {
            const {
              id = '',
              createTime = '',
              assetName = '',
              updateTime = '',
              eliminateStatus = '',
            } = _d;
            obj[id] = {
              ..._d,
              createAt: createTime,
              updateAt: updateTime,
              name: assetName,
              eventState: eliminateStatus,
            };
            voiceArr.push({ text: voiceStr(_d), id: id });
          }
        });

        state.faultObj = obj;
        let faultData = Object.keys(obj).map((_key) => {
          return obj[_key];
        });
        // 故障弹框 参数 -> params 组件
        voice.setCallBack(voiceCallBack);
        voice.add(voiceArr, { faultData: faultData.reverse() });
      }
    };

    const monitorMqtt = () => {
      const mqttStaticObj = {
        side: 'web',
        mqttType: 'common',
      };
      checkDeptList?.forEach((c) => {
        staticData.mqttList.push({
          ...mqttStaticObj,
          value: '/alertMessage',
          deptNum: c,
          key: `${c}MatrixAlertMessageModal`,
        });
      });
      clientMqtt({
        list: staticData.mqttList,
        callBack: _clientMessage,
        prefix: staticData.prefix,
      });
    };

    const getData = (response) => {
      //获取接口数据
      state.requestData = [];
      state.errorMsg = '';
      if (response && response.statusCode === HttpCode.SUCCESS) {
        const _data = omit(response, ['message', 'result', 'statusCode']);
        state.requestData = _data;
      } else {
        state.errorMsg = response?.message || '';
      }
    };

    const _onInit = async () => {
      //切换场站的方法
      state.loading = true;
      state.deptViewType = OPTION_ENUM.ENUM_ENERGY; //切换成场站侧边栏
      getData(
        await getStationSide(URL_REQUEST_ENUM.ENERGYSTORAGE, {
          deptNums: checkDeptList,
          dataPositionEnum: 'FIRST_PAGE',
          disPlay: (disPlay || initDis) === 'all' ? 1 : '',
          menuCode,
        }),
      );
      await monitorMqtt();
      state.loading = false;
    };

    useEffect(() => {
      _onInit();
    }, []);

    useUnmount(() => {
      SlideInModal.dismiss();
      hocModal.dismiss();
      clearMqtt({ list: staticData.mqttList, prefix: staticData.prefix });
      voice.destory();
    });

    const getDataList = () => {
      const { deptViewType } = state;
      if (deptViewType) return OPTION_LIST[deptViewType] || [];
    };

    const enterSecondLevel = async (type) => {
      //箭头点击显示二级页面
      if (state.deptViewType === OPTION_ENUM.ENUM_ENERGY) {
        hocModal.show(
          {
            title: ' ',
            closeIcon: ImageRes.close,
            type,
            paramData: state.paramData,
          },
          SidebarSecondLevel,
        );
      } else {
        //设备侧边栏的二级弹窗
        // const response = await getChildAsset(URL_REQUEST_ENUM.ENERGYSTORAGE, {
        //   assetNum: firstEquipment.assetNum,
        //   systemType: firstEquipment.assetType,
        //   viewId: 1,
        // });

        // const firstParent =
        //   (response.parentMessage?.length && response.parentMessage[0].assetName) || ''; //第一个父级

        // const crumbsArr = response.parentMessage?.length
        //   ? _.map(response.parentMessage, (item) => ({
        //       name: item.assetName,
        //       id: item.assetNum,
        //       data: item,
        //     }))
        //   : [];
        // const res = await getDeviceList({
        //   assetNum: firstEquipment.assetNum,
        //   menuCode,
        //   thirdClass: 'E1311',
        //   deptNum: '01001053',
        // });

        const _nowDept = _.find(deptList, (item) => item.deptNum === firstEquipment?.deptNum);
        hocModal.show(
          {
            title: `${_nowDept?.deptName || ''}#${firstEquipment.assetName || ''}`,
            closeIcon: ImageRes.close,
            type,
            stationType: STATION_URL_ENUM[stationType],
            crumbsColor: '#6CF9F9',
            paramData: state.paramData,
            firstEquipment: firstEquipment,
            crumbsArr: [],
          },
          EquipmentSecondLevel,
        );
      }
    };

    const setModalParam = (param) => {
      //给二级弹窗传值的方法
      state.paramData = param;
    };

    const _upDataOption = async (obj = {}) => {
      //单个设备点击方法
      state.loading = true;
      state.paramData = { energyStoragWorkType: 'fault', eliminateStatus: 'notEliminated' };
      const { deptViewType } = obj;
      state.deptViewType = deptViewType;
      if (deptViewType === OPTION_ENUM.ENUM_ENERGY) {
        state.modalTitle = '';
        state.equipmentData = {};
        getData(
          await getStationSide(URL_REQUEST_ENUM.ENERGYSTORAGE, {
            deptNums: checkDeptList,
            dataPositionEnum: 'FIRST_PAGE',
            disPlay: (disPlay || initDis) === 'all' ? 1 : '',
            menuCode,
          }),
        );
      } else {
        const {
          slide = {},
          slide: {
            assetInfo = {},
            assetInfo: { assetType = '', assetNum = '', deptNum = '' },
          },
        } = obj;
        const _nowDept = _.find(deptList, (item) => item.deptNum === deptNum);
        state.modalTitle = _nowDept;
        state.equipmentData = { ...slide };
        dispatch({
          type: 'PhotovoltaicTVMqtt/onChangeData', //dva存进首页选中的设备数据
          payload: {
            firstEquipment: {
              ...assetInfo,
              thirdClass: obj?.slide?.thirdClass || '',
              deptNum: obj?.slide?.deptNum || '',
            },
          },
        });
        getData(
          await getEquipmentSide(URL_REQUEST_ENUM.ENERGYSTORAGE, {
            assetNum,
            systemType: assetType,
            dataPositionEnum: 'FIRST_PAGE',
            menuCode,
          }),
        );
      }
      state.loading = false;
    };

    useImperativeHandle(ref, () => {
      //获取子组件ref
      return {
        _upDataOption,
        _onInit,
      };
    });

    const onEmptyRender = (imgUrl = 'system_error', height) => {
      const { errorMsg } = state;
      return (
        <div className={styles.empty_wrap}>
          <JKEmpty
            isPadding={false}
            isCenter={true}
            isBorder={false}
            height={height}
            icon={ImageRes[errorMsg.length > 0 ? imgUrl : 'work_empty']}
            description={errorMsg.length > 0 ? errorMsg : '暂无数据'}
          />
        </div>
      );
    };

    const renderContent = () => {
      const datalist = getDataList();
      return map(datalist || [], ({ type }, index) => {
        const ItemComponent = WIDGET_SIDE[type];
        const data = state.requestData[type];
        return (
          <div
            className={`${styles.container} ${
              index === datalist.length - 1 ? styles.isLast : null
            }`}
            key={index}
          >
            <div className={styles.header} onClick={() => enterSecondLevel(type)}>
              <div className={styles.icon_left}>
                <img src={ImageRes.side_icon} />
              </div>
              <div className={styles.title}>{TITLE_ENUM[type]?.name || ''}</div>
              <div className={styles.more_wrap}>
                <img src={ImageRes.back} />
              </div>
            </div>
            {(isArray(data) ? data?.length : data) ? (
              <ItemComponent
                setModalParam={setModalParam}
                data={data}
                equipmentData={state.equipmentData}
              />
            ) : (
              onEmptyRender('system_error', 100)
            )}
          </div>
        );
      });
    };

    return (
      <div className={styles.sideContainer}>
        {state.loading ? (
          <div className={styles.spin_wrap}>
            <Spin spinning={state.loading} className={styles.spinStyle} />
          </div>
        ) : Object.keys(state.requestData)?.length ? (
          renderContent()
        ) : (
          <div className={styles.side_empty}>{onEmptyRender('system_white_error', 150)}</div>
        )}
      </div>
    );
  },
);

export default connect(
  ({ PhotovoltaicTV, PhotovoltaicTVMqtt }) => {
    return {
      firstEquipment: PhotovoltaicTVMqtt.firstEquipment, //首页选中的设备信息
      deptList: PhotovoltaicTV?.deptList || [], //所有场站信息
      disPlay: PhotovoltaicTV?.disPlay || '', //所有场站信息
      stationType: PhotovoltaicTV.stationType || '',
    };
  },
  null,
  null,
  { forwardRef: true },
)(RightSidebar);
