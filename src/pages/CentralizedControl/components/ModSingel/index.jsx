import React, { Component, Fragment } from 'react';
import styles from './index.less';
import { iconUrl } from '@/pages/helper';
import { STATUS_ENUM, isEmpty } from './helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { currency } from '@/pages/CentralizedControl/js/currency';
import {
  eventCodeModal,
  FAN_STATUS_ENUM,
  MARKER_LABEL_ICON,
} from '@/pages/CentralizedControl/helper';
import ToolTipHoc from '@/components/TooltipHoc';
import ScheduleStip from '@/pages/CentralizedControl/components/ScheduleStip';

const MyIcon = createFromIconfontCN({
  scriptUrl: iconUrl,
});

class ModSingel extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  _flotationRender = slide => {
    let eventPerson =
      currency?.eventObj[slide?.eventObj?.fault[slide?.eventObj?.fault?.length - 1]] || {}; //处理人
    return (
      <div className={styles.martFloat}>
        <div className={styles.martTitle}>
          <div>
            <span style={{ color: STATUS_ENUM[slide?.state]?.color || '' }}>
              {slide?.name || ''}
            </span>
            {slide?.eventObj[eventCodeModal.limitRun]?.length ? (
              <MyIcon
                type={MARKER_LABEL_ICON[eventCodeModal.limitRun]?.iconName || ''}
                className={styles.allIcon}
                style={{
                  color: MARKER_LABEL_ICON[eventCodeModal.limitRun]?.color || '',
                  border: `1px solid ${MARKER_LABEL_ICON[eventCodeModal.limitRun]?.color || ''}`,
                }}
              />
            ) : null}
          </div>
          <div className={styles.martTitle_realState}>{slide?.realState || ''}</div>
        </div>
        <div className={styles.martAllEvent}>
          {Object.keys(slide?.eventObj || {}).map(bal => {
            const eventCount = slide?.eventObj[bal]?.length || 0;
            return (
              <Fragment key={bal}>
                <div className={styles.martEvent}>
                  <div>
                    <span style={{ background: MARKER_LABEL_ICON[bal]?.color }}>
                      {MARKER_LABEL_ICON[bal]?.name || ''}
                    </span>
                    {eventCount}
                  </div>
                  <div className={styles.martContent}>
                    {currency?.eventObj[slide?.eventObj[bal][eventCount - 1]]?.content || ''}
                  </div>
                </div>
              </Fragment>
            );
          })}
          {eventPerson?.name ? (
            <div className={styles.martFloatBottom}>
              <div>
                {' '}
                处理人:<span className={styles.martPerson}>{eventPerson?.name || ''}</span>
              </div>
              <div>
                <img src={eventPerson?.avatar || ''} />{' '}
              </div>
            </div>
          ) : null}
        </div>
        <div className={styles.martBottom}>
          {Object.values(slide?.modelInfo || {}).map(bal => {
            return (
              <div className={styles.wind} key={bal?.businessKey}>
                <div>
                  <div>{bal?.name || ''}</div>
                  {['active_power', ' WT51']?.includes(bal?.businessKey) ? (
                    <ScheduleStip val={slide?.powerPercentage || 0} size={'large'} />
                  ) : null}
                </div>
                <div>
                  {isEmpty(slide[bal?.businessKey] || '')}
                  <span>{bal?.unitName || ''}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  renderList = () => {
    const { val = {}, handelTab, handelDoubleTab, width, singelShow } = this.props;
    let isCheck = val?.assetNum && singelShow === val.assetNum;
    return (
      <div
        className={[
          styles.contentList,
          STATUS_ENUM[val?.state || '']?.name || '', //风机运行状态
          singelShow && singelShow.length
            ? !isCheck
              ? val?.state === FAN_STATUS_ENUM.FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN
                ? styles.unCheck
                : styles.unSecond
              : ''
            : '', //判断点击灰暗状态
        ].join(' ')}
        onClick={() => handelTab(val)}
        onDoubleClick={() => {
          handelDoubleTab(val);
        }}
        id="ModSingel"
      >
        {!STATUS_ENUM[val?.state || '']?.allBord ? (
          <div
            style={{ background: STATUS_ENUM[val?.state]?.leftColor || '' }}
            className={styles.contentLeft}
          />
        ) : null}
        <div className={styles.content} style={{ fontSize: `${Math.ceil(width / 11)}px` }}>
          <div className={styles.listTop}>
            <div className={styles.title}>{val?.name || ''}</div>
            <div className={styles.topRight}>
              {Object.keys(val?.eventObj || {})?.map((v, index) => (
                <MyIcon
                  type={MARKER_LABEL_ICON[v]?.iconName || ''}
                  className={styles.allIcon}
                  style={{
                    color: MARKER_LABEL_ICON[v]?.color || '',
                    border: `1px solid ${MARKER_LABEL_ICON[v]?.color || ''}`,
                  }}
                  key={index}
                />
              ))}
            </div>
          </div>
          <div className={styles.listCenter}>
            <div>
              {isEmpty(val?.WT2 || '')}
              <span>{val?.modelInfo?.WT2?.unit || val?.modelInfo?.wind_speed?.unit || ''}</span>
            </div>
            <div>
              {isEmpty(val?.WT51 || '')}
              <span>{val?.modelInfo?.WT51?.unit || val?.modelInfo?.active_power?.unit || ''}</span>
            </div>
          </div>
          {val?.state === FAN_STATUS_ENUM.FAN_STATUS_ENUM_RUN && (
            <ScheduleStip val={val?.powerPercentage || 0} size={'small'} />
          )}
        </div>
      </div>
    );
  };

  render() {
    return this.renderList();
  }
}
export default ToolTipHoc(ModSingel, styles);
