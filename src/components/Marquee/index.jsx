import React, { forwardRef, useImperativeHandle } from 'react';
import _ from 'lodash';
import moment from 'moment';
import styles from './index.less';
import QueueAnim from 'rc-queue-anim';
import message from '#/components/Message';
import hocModal from '@/components/ModalHoc';
import { connect } from 'dva';
import { WEIGHT_ENUM } from '@/pages/helper';
import { useSetState, useInterval } from 'ahooks';

const Marquee = forwardRef((props = {}, ref) => {
  const [state, setState] = useSetState({
    showIndex: 0,
    data: props?.data?.size ? props?.data : new window.Map(),
    alertCount: props?.alertCount || 0,
  });

  // mqtt更新
  const mqttMessage = (res = {}) => {
    if (!res?.length) return;
    const { data } = state;
    let _dataObj = data?.size ? new window.Map([...data]) : new window.Map(),
      _alertCount = state.alertCount;
    _.map(res || [], (_l) => {
      const { confirmed, id = '', deptNum = '', workType = '' } = _l;
      if (workType === 'limitRun') return;
      const isConfirmed = Number(confirmed);
      if (props?.checkDeptList?.includes(deptNum)) {
        if (data.get(id) && isConfirmed) {
          _dataObj.delete(id);
          _alertCount -= 1;
        } else if (!isConfirmed) {
          _dataObj.set(id, { ..._l });
          _alertCount += 1;
        }
      }
    });

    setState({
      data: _dataObj.size ? new window.Map([..._dataObj]) : new window.Map(),
      alertCount: _alertCount,
    });
  };

  useImperativeHandle(ref, () => {
    return {
      mqttMessage,
    };
  });

  // 计时轮播
  useInterval(() => {
    if (state.showIndex >= state?.data?.size - 1) {
      setState({
        showIndex: 0,
      });
    } else {
      let ind = state?.showIndex;
      ind += 1;
      setState({
        showIndex: ind,
      });
    }
  }, props?.time || 3000);

  // 打开二级弹框
  const openAlertModal = () => {
    if (!props?.modal) {
      message.error('二级页面没有赋值');
      return;
    }

    // 告警弹框
    hocModal.show(
      {
        title: '',
        fanSlide: {},
        type: '',
        _eventSelectData: {},
        _otherParams: { deptNum: '' },
        _props: { ...props },
        ...(props?.modalInfo || {}),
      },
      props?.modal,
    );
  };

  // 动画
  const renderQueueAnim = (_slide = {}) => {
    const _deptSlide = props?.deptList.filter((_d) => _d?.deptNum === _slide?.deptNum)[0] || {};
    return (
      <QueueAnim
        className={styles.marquee_animate_wrap}
        type={['bottom', 'top']}
        ease={['easeOutQuart', 'easeInOutQuart']}
      >
        <div className={styles.mas_slide_con} key={_slide?.id}>
          <span
            className={styles.msc_dy}
            style={{
              background: `${
                WEIGHT_ENUM[_slide?.alertType]?.color || WEIGHT_ENUM.SLIGHT.background
              }80`,
            }}
          >
            <span
              className={styles.msc_xy}
              style={{
                background: WEIGHT_ENUM[_slide?.alertType]?.color || WEIGHT_ENUM.SLIGHT.color,
              }}
            />
          </span>
          {_.map(props?.dataEnum || [], (_s, _i) => {
            let val = '',
              name = _s?.name || '';
            switch (name) {
              case 'createTime':
                val = moment(_slide[name]).format('YYYY.MM.DD HH:mm:ss');
                break;
              case 'alertType':
                val = WEIGHT_ENUM[_slide[name]]?.val || '';
                break;
              case 'deptName':
                val = _deptSlide?.deptName || '';
                break;
              default:
                val = _slide[name] || '';
                break;
            }
            return (
              <span
                key={_i}
                className={`
                      ${styles.msc_inner}
                      ${_s?.ellipsis ? styles.msc_ellipsisInner : ''}
                      ${_s?.line ? styles.msc_borderInner : ''}
                   `}
                style={
                  name === 'alertType'
                    ? {
                        color: WEIGHT_ENUM[_slide[name]]?.color || '#FFFFFF',
                      }
                    : {}
                }
              >
                {val}
              </span>
            );
          })}
        </div>
      </QueueAnim>
    );
  };

  const renderLiseSlide = (dom) => {
    return (
      <div key={state.showIndex} className={styles.marquee_alert_slide}>
        {dom}
      </div>
    );
  };

  const renderAlertInner = () => {
    const { data, showIndex, alertCount } = state;
    let aniDom = null;
    if (data?.size) {
      aniDom = renderQueueAnim([...data?.values()][showIndex]);
    }

    return (
      <div className={styles.marquee_alert}>
        <div className={styles.marquee_alert_num}>告警 {alertCount || 0}</div>
        {data?.size ? renderLiseSlide(aniDom) : null}
      </div>
    );
  };

  return (
    <div className={styles.marquee} onClick={openAlertModal}>
      {renderAlertInner()}
      <i className={styles.marquee_icon} />
    </div>
  );
});
export default connect(
  ({ PhotovoltaicTV }) => ({
    checkDeptList: PhotovoltaicTV?.checkDeptList || [],
    deptList: PhotovoltaicTV?.deptList || [],
  }),
  null,
  null,
  { forwardRef: true },
)(Marquee);
