import React, { memo, useEffect, useState } from 'react';
import { useReactive } from 'ahooks';
import { ImageRes } from '@/assets/img/control/index';
import moment from 'moment';
import { isTRDate } from '#/utils/attribute';
import hocModal from '@/components/ModalHoc';
import { SECONDARY_HEAD_STATE } from '@/pages/Centralized/AirForce/components/EventFlow/Record/helper';
import EquipmentSecondLevel from '@/pages/EnergyScreenMonitoring/components/EquipmentSecondLevel';
import { mqttCentre } from '#/utils/mqttCentre';
import { MQTT_ENUM } from '@/pages/EnergyScreenMonitoring/helper';
import { WIDGET_ENUM, GRADE_ENUM } from '../helper';
import { connect } from 'dva';
import { URL_REQUEST_ENUM, clientMqtt, clearMqtt } from '@/pages/helper';
import { getChildAsset } from '@/services/monitoring';
import PropTypes from 'prop-types';
import _ from 'lodash';
import styles from './style.less';
import { useStaticState } from '#/utils/trHooks';

/**
 *
 * @param data //设备侧边栏初始化请求的数据
 * @param equipmentData //选中的设备数据
 * @param checkDeptList //选中的场站数组
 * @param deptList //所有场站信息
 * @param setModalParam //给二级页面传数据的方法
 *
 *
 */
function WorkFollow({ data, equipmentData, checkDeptList, deptList, setModalParam }) {
  const {
    assetInfo,
    assetInfo: { assetName = '', assetType = '', deptNum = '' },
  } = equipmentData;

  const TIME_FORMAT = 'YYYY.MM.DD HH:mm:ss';
  const state = useReactive({
    selectCode: 'fault',
  });
  const staticData = useStaticState({
    prefix: 'sideWorkFollow',
    mqttList: [],
  });

  const [mapObj, setMapObj] = useState(new window.Map());

  const setMqtt = (mqttData) => {
    _.forEach(mqttData, (minfo) => {
      const { workType = '', assetNum = '', deptNum = '', eliminateStatus = '', id = '' } = minfo;
      if (workType === 'limitRun') return;
      if (checkDeptList.includes(deptNum)) {
        if (assetNum === assetInfo?.assetNum) {
          //在判断是否在当前这个设备
          const newEquipmentArr = mapObj.get(workType)?.dataList || []; //获取当前这个设备的所有故障信息
          if (eliminateStatus === 'eliminate') {
            //在判断这条故障消除还是未消除
            newEquipmentArr.splice(
              newEquipmentArr.findIndex((_val) => _val.id === id),
              1,
            );
          } else {
            newEquipmentArr.push(minfo);
          }
          const sortArr = _.cloneDeep(newEquipmentArr).sort((x, y) => {
            return y.createTime - x.createTime;
          });
          mapObj.set(workType, { ...mapObj.get(workType), dataList: sortArr });
          setMapObj(new window.Map([...mapObj]));
        }
      }
    });
  };

  const monitorMqtt = () => {
    //监听mqtt
    const mqttStaticObj = {
      side: 'web',
      mqttType: 'common',
    };
    checkDeptList?.forEach((c) => {
      staticData.mqttList.push({
        ...mqttStaticObj,
        value: '/alertMessage',
        deptNum: c,
        key: `${c}sideWorkFollowAlertMessage`,
      });
    });
    clientMqtt({ list: staticData.mqttList, callBack: setMqtt, prefix: staticData.prefix });
  };

  useEffect(() => {
    monitorMqtt();
    _.forEach(data, (item) => {
      mapObj.set(item.code, { ...item });
    });
    setMapObj(new window.Map([...mapObj]));
    return () => {
      clearMqtt({ list: staticData.mqttList, prefix: staticData.prefix });
      mqttCentre.unsubscribeReconnect(
        `${staticData.prefix}${MQTT_ENUM.ENUM_MAIN_HEADER_ALERT.key}Reconnect`,
      );
    };
  }, []);

  //接口获取父级设备
  const getParentLevel = (assetNum, systemType) =>
    getChildAsset(URL_REQUEST_ENUM.ENERGYSTORAGE, { assetNum, systemType, viewId: 1 });

  const historyShow = async (eventState = '1') => {
    //历史消息点击,已确认
    const response = await getParentLevel(assetInfo.assetNum, equipmentData?.thirdClass || '');
    const firstParent =
      (response.parentMessage?.length && response.parentMessage[0].assetName) || ''; //第一个父级

    const crumbsArr = response.parentMessage?.length
      ? _.map(response.parentMessage, (item) => ({
          name: item.assetName,
          id: item.assetNum,
          data: item,
        }))
      : [];

    const _nowDept = _.find(deptList, (item) => item.deptNum === deptNum);
    hocModal.show(
      {
        title: `${_nowDept?.deptName || ''}#${firstParent || assetName || ''}`,
        closeIcon: ImageRes.close,
        type: WIDGET_ENUM.WIDGET_WORK_FOLLOW, //tabs选中项是故障告警
        paramData: { eventState, eventType: state.selectCode }, //
        firstEquipment: crumbsArr?.length > 1 ? crumbsArr[0]?.data : assetInfo,
        crumbsArr:
          crumbsArr?.length > 2 ? crumbsArr.slice(1) : crumbsArr.slice(crumbsArr.length - 1) || [],
      },
      EquipmentSecondLevel,
    );
  };

  // const itemClick = async (id, val) => {//单个故障节点点击, 未确认
  //   const response = await getParentLevel(val.assetNum, val.systemType)
  //   const firstParent = response.parentMessage?.length && response.parentMessage[0].assetName || ''//第一个父级

  //   const crumbsArr = response.parentMessage?.length ?
  //     _.map(response.parentMessage, (item) => ({ name: item.assetName, id: item.assetNum, data: item })) : []

  //   const _nowDept = _.find(deptList, (item) => item.deptNum === deptNum)

  //   hocModal.show({
  //     title: `${(_nowDept.deptName || '')}#${firstParent || (val.assetName || '')}`,
  //     closeIcon: ImageRes.close,
  //     type: WIDGET_ENUM.WIDGET_WORK_FOLLOW,
  //     paramData: val,
  //     firstEquipment: crumbsArr?.length > 1 ? crumbsArr[0]?.data : assetInfo,
  //     crumbsArr: crumbsArr?.length > 2 ? crumbsArr.slice(1) : (crumbsArr.slice(crumbsArr.length - 1) || [])
  //   }, EquipmentSecondLevel);
  // }

  const childRender = () => {
    const { selectCode } = state;
    let arr = mapObj.get(selectCode)?.dataList || [];

    return arr?.length ? (
      arr.map((val, index) => {
        const { createTime = '', description = '' } = val;
        const tempTime = moment.duration(moment().diff(moment(createTime)));
        const tempDays = tempTime.days(),
          tempHours = tempTime.hours(),
          tempMinutes = tempTime.minutes(),
          tempStr = `${tempDays ? tempDays : ''}${tempDays ? '天' : ''}${
            tempHours ? tempHours : ''
          }${tempHours ? '小时' : ''}${tempMinutes ? tempMinutes : ''}${tempMinutes ? '分' : ''}`;
        return (
          <div className={styles.cenItem} key={index} onClick={() => historyShow('0')}>
            <div className={styles.lastItem}>
              <div>{description}</div>
              <div style={{ fontSize: '12px' }}>用时:{tempStr}</div>
            </div>
            <div className={styles.lastItem}>
              {isTRDate(Number(createTime)) ? moment(Number(createTime)).format(TIME_FORMAT) : '-'}
            </div>
          </div>
        );
      })
    ) : (
      <div className={styles.centerFlex}>
        <img src={ImageRes.work_empty} style={{ width: '90px', height: 'auto' }} />
        <p style={{ fontSize: '12px' }}>暂无数据</p>
      </div>
    );
  };

  const tabsChange = (val) => {
    //选项卡tabs切换
    state.selectCode = val?.code || '';
    setModalParam({ eventState: SECONDARY_HEAD_STATE.zero, eventType: val?.code || '' }); //给二级工作跟踪传选中的事件类型和故障类型
  };

  return (
    <div className={styles.workFollow}>
      {/* tabs选项卡渲染 */}
      <div className={styles.cenTop}>
        {data &&
          data.map((val, index) => {
            let num =
              mapObj.get(val?.code)?.dataList.filter((item) => item.confirmed === '0')?.length || 0;
            return (
              <div
                className={state.selectCode == val.code ? styles.checkBlue : null}
                key={index}
                onClick={() => tabsChange(val)}
              >
                {val.name}({num})
              </div>
            );
          })}
      </div>
      {/* 故障列表 */}
      <div className={styles.scrollBottom}>{childRender()}</div>
      <p className={styles.history}>
        <span onClick={() => historyShow()}>查看历史消息</span>
      </p>
    </div>
  );
}

WorkFollow.propTypes = {
  data: PropTypes.array,
  checkDeptList: PropTypes.array,
  equipmentData: PropTypes.object,
};

export default connect(({ PhotovoltaicTV }) => ({
  checkDeptList: PhotovoltaicTV?.checkDeptList || [], //选中的场
  deptList: PhotovoltaicTV?.deptList || [], //所有场站信息
}))(memo(WorkFollow, () => true));
