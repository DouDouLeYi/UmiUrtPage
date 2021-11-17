import React, { memo, useRef } from 'react';
import { WIDGET_ENUM } from '@/pages/PhotovoltaicPV/Side/helper';
import EventFlow from '@/pages/Centralized/AirForce/components/EventFlow';
import { useReactive, useUpdateEffect } from 'ahooks';
import PropTypes from 'prop-types';
import styles from './style.less';

function WorkFollowTwo({ equipmentData, tabType, paramData }) {
  const { confirmed: eventState = '0', workType: eventType = 'fault', id = '' } = paramData;
  const workRef = useRef();

  const state = useReactive({
    equipmentData: {},
  });

  useUpdateEffect(() => {
    if (tabType === WIDGET_ENUM.WIDGET_WORK_FOLLOW) {
      state.equipmentData = { ...equipmentData };
      const { eventSelectData } = workRef.current.state;
      const _eventState = eventSelectData?.eventState;
      const _eventType = eventSelectData?.eventType;
      workRef.current &&
        workRef.current.changeUpdata(false, {
          assetNum: equipmentData.assetNum,
          eventState: _eventState,
          eventType: _eventType,
        });
    }
  }, [equipmentData, tabType]);

  return (
    <div className={styles.workFollowTwoWrap}>
      <EventFlow
        ref={workRef}
        _props={{ dicUrl: '/pv-control/alert/asset', pageType: 'tabs', id }}
        _otherParams={{ deptNum: equipmentData.deptNum }}
        _eventSelectData={{ assetNum: equipmentData.assetNum, eventState, eventType }}
        displaySelectList={['EventType', 'SecondaryHeadState', 'time']}
      />
    </div>
  );
}

WorkFollowTwo.propTypes = {
  equipmentData: PropTypes.object,
  tabType: PropTypes.string,
};

export default memo(WorkFollowTwo);
