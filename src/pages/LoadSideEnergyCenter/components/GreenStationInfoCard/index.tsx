import React, { useEffect } from 'react';
import emitter from '#/utils/events';
// @ts-ignore
import styles from './index.less';
import { useSetState } from 'ahooks';
import QueueAnim from 'rc-queue-anim';
import type IStationObj from '../../type';
import { CloseOutlined } from '#/utils/antdIcons';
import classnames from 'classnames';
import { MIDDLE_LIST } from './helper';

interface IState {
  show: boolean;
  stationData: IStationObj;
  stationInfo: IInfo;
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

const StationInfoCard: React.FC<{ status: string; menuCode: string }> = () => {
  const [state, setState] = useSetState<IState>({
    show: false,
    stationData: {},
  });

  const _showStationMap = (emitData: Record<string, unknown>) => {
    setState({
      show: true,
    });
    setState({ stationData: emitData.data });
  };

  useEffect(() => {
    emitter.addListener('__showStationMap__', _showStationMap);
    return () => {
      emitter.removeListener('__showStationMap__', _showStationMap);
    };
  }, []);

  const divider = <div className={styles.dividerLine} />;

  const _handleClose = () => {
    setState({ show: false, stationData: {} });
    emitter.emit('__showMarkerLabel__', 'clearClickState');
  };

  return (
    <QueueAnim type={['bottom', 'top']}>
      {state.show ? (
        <div key="load-source-stationCard">
          <div
            className={classnames(styles.stationCard)}
            key="load-source-stationCard"
            station-status={state?.stationData?.deptState}
          />
          <div
            className={classnames(styles.innerWrap)}
            station-status={state?.stationData?.deptState}
          >
            <div className={styles.close}>
              <CloseOutlined
                onClick={() => _handleClose()}
                style={{ backGround: '#ACB1C1', fontSize: '12px' }}
              />
            </div>
            {divider}
            <div className={styles.title}>
              <div className={styles.title_stationName}>{state.stationData?.deptName ?? '--'}</div>
            </div>
            {divider}
            <div className={styles.middleContent}>
              {MIDDLE_LIST.map((item) => {
                if (item.isDivider) {
                  return divider;
                }
                return (
                  <div
                    className={styles.middleContent_item}
                    key={item.valueKey}
                    data-itemKey={item.valueKey}
                  >
                    <span className={styles.middleContent_item_name}>{item.name}</span>
                    <span className={styles.middleContent_item_value}>
                      {item.render
                        ? item.render(state.stationData[item.valueKey] || 0)
                        : state.stationData[item.valueKey] || '0'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </QueueAnim>
  );
};

export default StationInfoCard;
