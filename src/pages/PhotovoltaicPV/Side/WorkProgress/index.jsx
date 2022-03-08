import React, { useEffect, useRef, memo, Fragment } from 'react';
import { getOption, FINISH_STATUS, PLAN_ENUM, PLAN_TEXT } from './helper';
import { useReactive, useInterval } from 'ahooks';
import PropTypes from 'prop-types';
import hocModal from '@/components/ModalHoc';
import SidebarSecondLevel from '@/pages/PhotovoltaicPV/components/SidebarSecondLevel';
import { ImageRes } from '@/assets/img/control/index';
import { URL_REQUEST_ENUM } from '@/pages/helper';
import { getStationSide } from '@/services/monitoring';
import { WIDGET_ENUM } from '../helper';
import { HttpCode } from '#/utils/contacts';
import { connect } from 'dva';
import styles from './style.less';
import * as meter from 'echarts';

function DishCom(props) {
  const {
    planObj: { notExpired, overdueMap },
    planText,
  } = props;
  const _allNum = notExpired + overdueMap;
  const finish = _allNum ? ((notExpired / _allNum) * 100).toFixed(0) : 0;
  const unFinished = _allNum ? ((overdueMap / _allNum) * 100).toFixed(0) : 0;
  const planRef = useRef();
  let planProgress = null;

  const _onResize = async () => {
    planProgress && planProgress.resize();
    setTimeout(() => {
      planProgress && planProgress.resize();
    }, 100);
  };

  useEffect(() => {
    planProgress = meter.init(planRef.current);
    planProgress.setOption(getOption(finish, _allNum, PLAN_TEXT[planText]));
    planProgress.on('click', (param) => {
      //仪表盘点击
      param.type === 'click' &&
        hocModal.show(
          {
            title: ' ',
            closeIcon: ImageRes.close,
            type: WIDGET_ENUM.WIDGET_WORK_PROGRESS,
            paramData: { option: planText },
          },
          SidebarSecondLevel,
        );
    });
    window.addEventListener('resize', _onResize, false);
    return () => {
      window.removeEventListener('resize', _onResize, false);
    };
  }, [finish, unFinished]);

  const deadLineRender = (title, num, status) => {
    //超期渲染
    return (
      <div>
        <font>{title}</font>
        <p>
          <span className={styles[FINISH_STATUS[status].style]} />
          <font>
            {FINISH_STATUS[status].text}
            {num}%
          </font>
        </p>
      </div>
    );
  };

  return (
    <div>
      <div className={styles.meter_wrap}>
        <div ref={planRef} className={styles.dish_wrpa} />
      </div>
      <div className={styles.time_wrap}>
        {deadLineRender(notExpired, finish, 'not')}
        {deadLineRender(overdueMap, unFinished, 'already')}
      </div>
    </div>
  );
}

DishCom.propTypes = {
  planObj: PropTypes.object,
  planText: PropTypes.string,
};

function WorkProgress({ data, checkDeptList }) {
  const state = useReactive({
    planObj: data,
    interval: 60000,
  });

  useEffect(() => {
    // const _firstObj = data[0]?.data || {}
    // const _planKey = Object.keys(_firstObj)
    // const _finishArr = Object.keys(_firstObj.unplanned)
    // const _totalObj = _.reduce(data, (obj, item, index) => {//计算每个厂站的总和
    //   if (index) {
    //     _.forEach(_planKey, (_item) => {
    //       _.forEach(_finishArr, (_val) => {
    //         obj[_item][_val] += item.data[_item][_val]
    //       })
    //     })
    //   }
    //   return obj
    // }, _.cloneDeep(_firstObj))
    // state.planObj = _totalObj

    return () => {
      state.interval = null;
    };
  }, []);

  useInterval(
    async () => {
      const response = await getStationSide(URL_REQUEST_ENUM.PV_CONTROL, {
        deptNums: checkDeptList,
      });
      if (response && response.statusCode === HttpCode.SUCCESS) {
        state.planObj = response?.workProgress || {};
      }
    },
    state.interval,
    { immediate: false },
  );

  return (
    <div className={styles.WorkProgress_wrap}>
      {state.planObj.plan && (
        <Fragment>
          <DishCom planObj={state.planObj.plan} planText={PLAN_ENUM.PLAN} />
          <DishCom planObj={state.planObj.unplanned} planText={PLAN_ENUM.UNPLANNED} />
        </Fragment>
      )}
    </div>
  );
}

WorkProgress.propTypes = {
  data: PropTypes.object,
  planObj: PropTypes.object,
  planText: PropTypes.string,
};

export default connect(({ PhotovoltaicTV }) => ({
  checkDeptList: PhotovoltaicTV?.checkDeptList || [], //选中的场
}))(memo(WorkProgress, () => true));
