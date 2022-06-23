import React, { useEffect, useRef, Fragment, forwardRef } from 'react';
import { getOption, FINISH_STATUS, PLAN_ENUM, PLAN_TEXT } from './helper';
import { useReactive, useInterval } from 'ahooks';
import hocModal from '@/components/ModalHoc';
import { ImageRes } from '@/assets/img/control/index';
import { getPVWorkProgress } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import styles from './index.less';
import * as meter from 'echarts';
import { SecondPagesCodeStyleModal, ThemeContext } from '@/pages/CentralizedControl/helper';
import { Empty } from 'antd';
import SpinLoading from '@/pages/CentralizedControl/components/SpinLoading';
import { sideCodeModal } from '@/pages/CentralizedControl/pages/Side/helper';

function DishCom(props) {
  const contextValue = React.useContext(ThemeContext);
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
            type: 'workProgress',
            ...contextValue,
            activeTab: sideCodeModal.CenterMonitor.gzjd,
            tabs: { ...(sideCodeModal.CenterMonitor || {}) },
            activeAsset: {},
            activeProjectType: { ...(props?.activeProject || {}) },
            paramData: { option: planText },
          },
          SecondPagesCodeStyleModal.CenterMonitor.Com,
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

const SideGzgz = forwardRef((props = {}) => {
  const contextValue = React.useContext(ThemeContext);
  const { selectDeptObj = {}, menuCode = '' } = contextValue || {};
  const state = useReactive({
    planObj: {},
    interval: 60000,
    spinLoading: true,
  });

  const getData = async () => {
    const response = await getPVWorkProgress({
      deptNums: [...Object.keys(selectDeptObj || {})],
      menuCode: menuCode || '',
    });
    if (response?.statusCode === HttpCode.SUCCESS) {
      state.planObj = response?.data || {};
    }
    state.spinLoading = false;
  };

  useEffect(() => {
    getData();
    return () => {
      state.interval = null;
    };
  }, []);

  useEffect(() => {
    if (!Object.keys(selectDeptObj)?.length) return;
    state.spinLoading = true;
    getData();
  }, [selectDeptObj]);

  useInterval(
    async () => {
      await getData();
    },
    state.interval,
    { immediate: false },
  );

  if (state.spinLoading) return <SpinLoading />;
  return (
    <div
      className={`${styles.WorkProgress_wrap} ${
        !state.planObj?.plan ? styles.WorkProgress_empty : ''
      }`}
    >
      {state.planObj?.plan ? (
        <Fragment>
          <DishCom planObj={state.planObj?.plan || {}} planText={PLAN_ENUM.PLAN} {...props} />
          <DishCom
            planObj={state.planObj?.unplanned || {}}
            planText={PLAN_ENUM.UNPLANNED}
            {...props}
          />
        </Fragment>
      ) : (
        <Empty imageStyle={{ height: '80px' }} image={ImageRes.work_empty} description="暂无数据" />
      )}
    </div>
  );
});

export default SideGzgz;
