import React, { useEffect, useRef } from 'react';
import emitter from '#/utils/events';
// @ts-ignore
import { RightOutlined } from '#/utils/antdIcons';
import styles from './index.less';
import { useSetState } from 'ahooks';
import QueueAnim from 'rc-queue-anim';
import { getDeptInfo, getCloudDeptInfo } from '@/pages/LoadSideEnergyCenter/service';
import type IStationObj from '../../type';
import { HttpCode } from '#/utils/contacts';
import _ from 'lodash';
import moment from 'moment';
import { CloseOutlined } from '#/utils/antdIcons';
import { turnToPage } from '../helper';
import { Popover } from 'antd';
import { MENU_TYPE_CODE } from '@/pages/LoadSideEnergyCenter/helper';
import classnames from 'classnames';

interface IState {
  show: boolean;
  stationData: IStationObj;
  stationInfo: IInfo;
  isShow: boolean;
}

interface IInfo {
  deptName: string;
  capacity: string;
  transProductionTime: number;
  deptState: string;
  faultName: string;
  faultStopTime: number;
  commStopTime: number;
  introduction: string;
}

const StationInfoCard: React.FC<{ status: string; menuCode: string }> = (props) => {
  const [state, setState] = useSetState<IState>({
    show: false,
    stationData: {},
    stationInfo: {},
    isShow: false,
  });

  const domRef = useRef(null);
  const _showStationMap = (emitData: Record<string, unknown>) => {
    setState({
      isShow: false,
    });
    setState({ stationData: emitData.data });
    onFetchDetail(emitData.data?.deptNum);
  };

  const onFetchDetail = async (deptNum: string) => {
    let res: any = null;
    switch (props.menuCode) {
      case MENU_TYPE_CODE.ENERAY_CENTER:
        res = await getDeptInfo({ farmNum: deptNum });
        break;
      case MENU_TYPE_CODE.CLOUD_CONTROL:
        res = await getCloudDeptInfo({ farmNum: deptNum });
        break;
      default:
        res = await getCloudDeptInfo({ farmNum: deptNum }, props?.menuCode);
        break;
    }
    if (res.statusCode === HttpCode.SUCCESS) {
      setState({
        show: true,
        stationInfo: _.cloneDeep({ ...(res?.data || {}) }),
        isShow: res?.data?.deptState !== '1',
      });
    }
  };

  useEffect(() => {
    emitter.addListener('__showStationMap__', _showStationMap);
    return () => {
      emitter.removeListener('__showStationMap__', _showStationMap);
    };
  }, []);

  const renderStatus = () => {
    if (state.stationInfo?.deptState === '3') {
      return '离线';
    }
    if (state.stationInfo?.faultStopTime) {
      switch (props.menuCode) {
        case MENU_TYPE_CODE.CLOUD_CONTROL:
          return `${state.stationInfo?.faultName}`;
        case MENU_TYPE_CODE.ENERAY_CENTER:
          return `${state.stationInfo?.faultName}故障`;
        default:
          return `${state.stationInfo?.faultName}`;
      }
    }
    return '--';
  };

  const divider = <div className={styles.dividerLine} />;

  const _handleTurnPage = () => {
    turnToPage(state.stationData.projectType, state.stationData.deptNum, props.menuCode);
  };

  const _handleClose = () => {
    setState({ show: false, stationInfo: {}, stationData: {} });
    emitter.emit('__showMarkerLabel__', 'clearClickState');
  };

  const { projectType } = state.stationData || {};

  return (
    <QueueAnim type={['bottom', 'top']}>
      {state.show ? (
        <div key="load-source-stationCard">
          <div
            className={classnames(
              styles.stationCard,
              [MENU_TYPE_CODE.CLOUD_CONTROL].includes(props.menuCode)
                ? styles.stationCard_contorl
                : null,
            )}
            key="load-source-stationCard"
            station-status={state?.stationData?.deptState}
          />
          <div
            className={classnames(
              styles.innerWrap,
              [MENU_TYPE_CODE.CLOUD_CONTROL].includes(props.menuCode)
                ? styles.innerWrap_contorl
                : null,
            )}
            station-status={state?.stationData?.deptState}
          >
            <div className={styles.close}>
              <CloseOutlined
                onClick={() => _handleClose()}
                style={{ backGround: '#ACB1C1', fontSize: '12px' }}
              />
            </div>
            {divider}
            <div className={styles.title} onClick={_handleTurnPage}>
              <div className={styles.title_stationName}>{state.stationData?.deptName ?? '--'}</div>
              <div>
                <RightOutlined />
              </div>
            </div>
            {divider}
            <div className={styles.installedCapacity}>
              {['EnergyStorageScreenMonitor'].includes(props.menuCode) ? (
                [
                  { name: '装机功率(kW)', code: 'installedPower' },
                  { name: '装机容量(kWh)', code: 'capacity' },
                  { name: '实时功率(kW)', code: 'realTimePower' },
                ]?.map((s) => {
                  return (
                    <div className={styles.oneWord}>
                      <div className={styles.leftWord}>{s.name}</div>
                      <div className={styles.rightWord}>
                        {state.stationData[s.code] || state.stationInfo[s.code] || 0}
                      </div>
                    </div>
                  );
                })
              ) : (
                <React.Fragment>
                  <div className={styles.oneWord}>
                    <div className={styles.leftWord}>
                      {projectType === '储能' ? '装机容量(MWh)' : '装机容量(MW)'}
                    </div>
                    <div className={styles.rightWord}>{state.stationInfo?.capacity || 0}</div>
                  </div>
                  <div className={styles.oneWord}>
                    <div className={styles.leftWord}>
                      {projectType === '储能' ? '装机功率(MW)' : '功率(MW)'}
                    </div>
                    <div className={styles.rightWord}>
                      {(state.stationData && projectType === '储能'
                        ? state.stationData.deptTotalPower
                        : _.round(_.divide(state.stationData.power, 1000), 2)) || '0'}
                    </div>
                  </div>
                </React.Fragment>
              )}
            </div>
            {divider}
            {[MENU_TYPE_CODE.ENERAY_CENTER, MENU_TYPE_CODE.STORAGE_MONITOR].includes(
              props.menuCode,
            ) ? (
              <div className={styles.des} ref={domRef}>
                <h4 style={{ color: 'white', marginBottom: '10px' }}>简介</h4>
                <Popover
                  content={<span>{state.stationInfo?.introduction || '--'}</span>}
                  trigger="hover"
                  placement="left"
                  getPopupContainer={() => domRef.current}
                  overlayClassName={styles.stationDesc}
                  overlayStyle={{ display: state.stationInfo?.introduction ? '' : 'none' }}
                >
                  <div style={{ color: '#CED0D3' }} className={styles.descDetail}>
                    {state.stationInfo?.introduction || '--'}
                  </div>
                </Popover>
              </div>
            ) : null}
            <div className={styles.dividerLine} style={{ display: state.isShow ? '' : 'none' }} />
            <div className={styles.status} style={{ display: state.isShow ? '' : 'none' }}>
              <div className={styles.leftIcon}>
                <div className={styles.outCircle}>
                  <div className={styles.innerCircle} />
                </div>
              </div>
              <div className={styles.status_right_word}>
                <div className={styles.status_title}>{renderStatus()}</div>
                <div className={styles.status_time}>
                  <div style={{ color: '#9DA0A6' }}>
                    {((state.stationInfo?.faultStopTime || state.stationInfo?.commStopTime) &&
                      moment(
                        state.stationInfo?.faultStopTime || state.stationInfo?.commStopTime,
                      ).format('YYYY.MM.DD HH:mm:ss')) ||
                      '--'}
                  </div>
                  <div style={{ color: '#CED0D3', display: 'none' }}>工程师正在处理</div>
                  <div className={styles.line} />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </QueueAnim>
  );
};

export default StationInfoCard;
