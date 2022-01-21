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
import AlertFloat from '@/pages/PhotovoltaicPV/Modal/AlertFloat';
import { voice } from '@/utils/voice';
import { isArray, omit, map } from 'lodash';
import { HttpCode } from '#/utils/contacts';
import { ImageRes } from '@/assets/img/control/index';
import { OPTION_LIST, WIDGET_SIDE, TITLE_ENUM, OPTION_ENUM, WIDGET_ENUM } from './helper';
import { POSITION_TYPE } from '@/pages/Centralized/components/SlideIn';
import { MQTT_ENUM } from '@/pages/PhotovoltaicPV/helper';
import { URL_REQUEST_ENUM, clientMqtt, clearMqtt } from '@/pages/helper';
import { getStationSide, getEquipmentSide } from '@/services/monitoring';
import { getChildAsset } from '@/services/monitoring';
import styles from './style.less';

const RightSidebar = forwardRef(
  ({ checkDeptList, dispatch, firstEquipment, deptList, deptInfo }, ref) => {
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
      deptViewType: OPTION_ENUM.ENUM_PHOTOVOLTAIC,
      modalTitle: '',
      paramData: {},
      requestData: {},
      loading: true,
      equipmentData: {},
      errorMsg: '',
      voiceArr: [],
      faultObj: {},
      faultModal: true,
      activeProjectType: '风电',
    });

    const prefix = 'side',
      MQTT_LIST = [MQTT_ENUM.ENUM_MAIN_HEADER_ALERT];

    const getDataList = () => {
      const { deptViewType } = state;
      if (deptViewType) return OPTION_LIST[deptViewType] || [];
    };

    const voiceStr = n => {
      return `${moment(n?.createTime || '').format('YYYY-MM-DD HH:mm:ss')} ${n?.description || ''}`;
    };

    const changeFaultModal = () => {
      SlideInModal.dismiss();
      let { faultObj, voiceArr } = state;
      _.map(Object.keys(faultObj) || [], id => {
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
      let faultData = voiceArr.map(n => {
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

    // mqtt数据
    const _clientMessage = async (res, key = '') => {
      let obj = { ...(state.faultObj || {}) },
        voiceArr = [];
      // 故障弹框
      if (key === `${prefix}${MQTT_ENUM.ENUM_MAIN_HEADER_ALERT.key}` && res instanceof Array) {
        _.map(res || [], _d => {
          if (checkDeptList.includes(_d?.deptNum)) {
            _.map(_d?.dataList || [], _l => {
              const { alertClassify = '', id = '', confirmed } = _l,
                classifyList = ['异常', '事故'],
                isConfirmed = Number(confirmed);
              if (!isConfirmed && classifyList.includes(alertClassify)) {
                obj[id] = { ..._l };
                voiceArr.push({ text: voiceStr(_l), id: id });
              }
            });
          }
        });

        state.faultObj = obj;
        let faultData = Object.keys(obj).map(key1 => {
          return obj[key1];
        });
        // 故障弹框 参数 -> params 组件
        voice.setCallBack(voiceCallBack);
        voice.add(voiceArr, { faultData: faultData.reverse() });
      }
    };

    const monitorMqtt = () => {
      clientMqtt({ list: MQTT_LIST, callBack: _clientMessage, prefix });
    };

    const getData = response => {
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

    const activeProjectTypeFun = (text = '') => {
      state.activeProjectType = text;
    };

    const _onInit = async () => {
      let projectTypeList = [];
      _.forEach(deptList || [], _d => {
        if (_d?.deptNum === 'all') return;
        if (!projectTypeList?.includes(_d?.projectType)) {
          projectTypeList.push(_d?.projectType || '');
        }
      });
      if (deptInfo?.deptNum) {
        activeProjectTypeFun(deptInfo?.projectType || '');
      } else if (projectTypeList?.length <= 1) {
        activeProjectTypeFun(projectTypeList[0]);
      } else {
        activeProjectTypeFun('风电');
      }
      //切换场站的方法
      state.loading = true;
      state.deptViewType = OPTION_ENUM.ENUM_PHOTOVOLTAIC; //切换成场站侧边栏
      getData(await getStationSide(URL_REQUEST_ENUM.PV_CONTROL, { deptNums: checkDeptList }));
      await monitorMqtt();
      state.loading = false;
    };

    useEffect(() => {
      _onInit();
    }, []);

    useUnmount(() => {
      SlideInModal.dismiss();
      hocModal.dismiss();
      clearMqtt({ list: MQTT_LIST, prefix });
      voice.destory();
    });

    const headFun = async type => {
      //箭头点击显示二级页面
      if (state.deptViewType === OPTION_ENUM.ENUM_PHOTOVOLTAIC) {
        hocModal.show(
          {
            title: ' ',
            closeIcon: ImageRes.close,
            type,
            paramData: state.paramData,
            deptInfo,
            activeProjectType: state.activeProjectType,
          },
          SidebarSecondLevel,
        );
      } else {
        //设备侧边栏的二级弹窗
        const response = await getChildAsset(URL_REQUEST_ENUM.PV_CONTROL, {
          assetNum: firstEquipment.assetNum,
          systemType: firstEquipment.assetType,
          viewId: 1,
        });

        const firstParent =
          (response.parentMessage?.length && response.parentMessage[0].assetName) || ''; //第一个父级

        const crumbsArr = response.parentMessage?.length
          ? _.map(response.parentMessage, item => ({
              name: item.assetName,
              id: item.assetNum,
              data: item,
            }))
          : [];
        hocModal.show(
          {
            title: `${state.modalTitle.deptName || ''}#${firstParent ||
              firstEquipment.assetName ||
              ''}`,
            closeIcon: ImageRes.close,
            type,
            crumbsColor: '#18a0fb',
            paramData: state.paramData,
            firstEquipment: crumbsArr?.length > 1 ? crumbsArr[0]?.data : firstEquipment,
            crumbsArr:
              crumbsArr?.length > 2
                ? crumbsArr.slice(1)
                : crumbsArr.slice(crumbsArr.length - 1) || [],
          },
          EquipmentSecondLevel,
        );
      }
    };

    const setModalParam = param => {
      //给二级弹窗传值的方法
      state.paramData = param;
    };

    const _upDataOption = async (obj = {}) => {
      //单个设备点击方法
      state.loading = true;
      state.paramData = {};
      const { deptViewType } = obj;
      state.deptViewType = deptViewType;
      if (deptViewType === OPTION_ENUM.ENUM_PHOTOVOLTAIC) {
        state.modalTitle = '';
        state.equipmentData = {};
        getData(await getStationSide(URL_REQUEST_ENUM.PV_CONTROL, { deptNums: checkDeptList }));
      } else {
        const {
          slide = {},
          slide: {
            assetInfo = {},
            assetInfo: { assetType = '', assetNum = '', deptNum = '' },
          },
        } = obj;
        const _nowDept = _.find(deptList, item => item.deptNum === deptNum);
        state.modalTitle = _nowDept;
        state.equipmentData = { ...slide };
        dispatch({
          type: 'PhotovoltaicTVMqtt/onChangeData', //dva存进首页选中的设备数据
          payload: {
            firstEquipment: assetInfo,
          },
        });
        getData(
          await getEquipmentSide(URL_REQUEST_ENUM.PV_CONTROL, {
            assetNum,
            systemType: assetType,
            dataPositionEnum: 'FIRST_PAGE',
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
      let projectList = [];
      deptList.forEach(_d => {
        if (_d?.projectType && !projectList?.includes(_d?.projectType)) {
          projectList.push(_d?.projectType || '');
        }
      });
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
            <div className={styles.header}>
              <div className={styles.title}>
                {TITLE_ENUM[type]?.name || ''}
                {type === WIDGET_ENUM.WIDGET_LOAD_FORE &&
                !deptInfo?.projectType &&
                projectList?.length > 1 ? (
                  <div className={styles.title_switch}>
                    {['风电', '光伏'].map(_v => {
                      return (
                        <span
                          key={_v}
                          className={state.activeProjectType === _v ? styles.active_switch : ''}
                          onClick={() => activeProjectTypeFun(_v)}
                        >
                          {_v}
                        </span>
                      );
                    })}
                  </div>
                ) : null}
              </div>
              <div className={styles.button}>
                <img src={ImageRes.back} onClick={() => headFun(type)} />
              </div>
            </div>
            {(isArray(data) ? (
              data?.length
            ) : (
              data
            )) ? (
              <ItemComponent
                setModalParam={setModalParam}
                data={data}
                equipmentData={state.equipmentData}
                activeProjectType={state.activeProjectType}
                deptInfo={deptInfo}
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
  ({ PhotovoltaicTVMqtt }) => {
    return {
      firstEquipment: PhotovoltaicTVMqtt.firstEquipment, //首页选中的设备信息
    };
  },
  null,
  null,
  { forwardRef: true },
)(RightSidebar);
