import React, { forwardRef, useImperativeHandle } from 'react';
import _ from 'lodash';
import moment from 'moment';
import styles from './index.less';
import QueueAnim from 'rc-queue-anim';
import message from '#/components/Message';
import hocModal from '@/components/ModalHoc';
import { WEIGHT_ENUM } from '@/pages/helper';
import { useSetState, useInterval } from 'ahooks';
import { ThemeContext } from '@/pages/CentralizedControl/helper';
import { TRContextBase } from '@/pages/CentralizedControl/base/TRContextBase';
import { CentralizedTrackEvent } from '@/utils/analysis';
import { WeatherComp } from '#/components/HeaderWithHome';

const Marquee = forwardRef((props = {}, ref) => {
  const {
    time = 3000,
    modal,
    modalInfo = {},
    dataEnum = [],
    alertObj = {},
    alertIds = [],
    showWeatherIcon = false,
    style = {},
    alertTotal = 0,
  } = props;
  const contextValue = React.useContext(ThemeContext);
  const { selectDeptObj = {} } = contextValue;
  const [state, setState] = useSetState({
    showIndex: 0,
    data: { ...(alertObj || {}) },
    dataIds: [...(alertIds || [])],
    alertTotal,
  });

  // mqtt更新
  const mqttMessage = (res = {}) => {
    if (!res?.length) return;
    const { data = {}, dataIds = [] } = state;
    let _dataObj = { ...data },
      _dataIds = [...dataIds],
      _alertTotal = state.alertTotal;
    _.map(res || [], (_d) => {
      const { confirmed, id = '', deptNum = '', workType = '' } = _d;
      if (workType === 'limitRun') return;
      const isConfirmed = Number(confirmed);
      if (selectDeptObj[deptNum]) {
        if (data[id] && isConfirmed) {
          delete _dataObj[id];
          _dataIds = _dataIds?.filter((ids) => ids !== id);
          _alertTotal -= 1;
        } else if (!isConfirmed) {
          _dataObj[id] = { ..._d };
          _dataIds.unshift(id);
          _alertTotal += 1;
        }
      }
    });
    setState({
      data: { ...(_dataObj || {}) },
      dataIds: [...(_dataIds || [])],
      alertTotal: _alertTotal,
    });
  };

  useImperativeHandle(ref, () => {
    return {
      mqttMessage,
    };
  });

  // 计时轮播
  useInterval(() => {
    if (state.showIndex >= state?.dataIds?.length - 1) {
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
  }, time || 3000);

  // 打开二级弹框
  const openAlertModal = () => {
    if (!modal) {
      message.error('二级页面没有赋值');
      return;
    }
    CentralizedTrackEvent(`告警弹窗`);
    // 告警弹框
    let other = {};
    if (props.topActive) {
      other = {
        topActive: props.topActive,
        title: '',
        showTopTab: true,
      };
    }
    hocModal.show(
      {
        ...(modalInfo || {}),
        ...contextValue,
        ...other,
      },
      () => {
        return TRContextBase(modal);
      },
    );
  };

  // 动画
  const renderQueueAnim = (_slide = {}) => {
    const _deptSlide =
      contextValue?.deptList.filter((_d) => _d?.deptNum === _slide?.deptNum)[0] || {};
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
          {_.map(dataEnum || [], (_s, _i) => {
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
              case 'description':
                val = `${_slide?.description || ''}${Number(_slide?.actived) ? '动作' : '复归'}`;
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
    const { data = {}, dataIds = [], showIndex = 0 } = state;
    let aniDom = null;
    if (dataIds?.length) {
      aniDom = renderQueueAnim(data[dataIds[showIndex]]);
    }

    return (
      <div className={styles.marquee_alert}>
        <div className={styles.marquee_alert_num}>
          告警 {state.alertTotal || dataIds?.length || 0}
        </div>
        {dataIds?.length ? renderLiseSlide(aniDom) : null}
      </div>
    );
  };

  const currentDept =
    Object.keys(selectDeptObj)?.length === 1 &&
    Object.keys(selectDeptObj).map((_d) => ({ ...selectDeptObj[_d] }));

  return (
    <div className={styles.marquee} onClick={openAlertModal} style={style}>
      {renderAlertInner()}
      {currentDept.length === 1 && showWeatherIcon ? (
        <WeatherComp stationInfo={currentDept?.[0]} />
      ) : (
        <i className={styles.marquee_icon} />
      )}
    </div>
  );
});
export default Marquee;
