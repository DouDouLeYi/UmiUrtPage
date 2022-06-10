import React, { Component, Fragment } from 'react';
import styles from './index.less';
import { STATUS_ENUM, MOLD_ENUM, isEmpty, MOLD_BOTTOM_ENUM } from '../../helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { EVENT_ENUM, FAN_STATUS_ENUM } from '@/pages/Centralized/helper';
import { EVENT_MARKER_LABEL_ICON } from '@/pages/Centralized/AirForce/helper';
import { iconUrl } from '@/pages/helper';
import ToolTipHoc from '@/components/TooltipHoc';
import ScheduleStip from '@/pages/Centralized/AirForce/components/ScheduleStip';
import PropTypes from 'prop-types';

const MyIcon = createFromIconfontCN({
  scriptUrl: iconUrl,
});
/**
 * @param {object} val  传入对象
 * @param {fucn} handelTab 点击矩阵块切换
 * @param {num} width  传入的宽
 * @param {num} height  传入的高
 * @param {string} singelShow 点击的id用来判断是否为选中状态
 */
// eslint-disable-next-line react/display-name
class ModSingel extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }

  _flotationRender = (slide) => {
    const _slide = slide;

    const EVENT_FLOAT_ENUM = {
      //事件对象关系-最新一条
      [EVENT_ENUM.ENUM_FAULT]: {},
      [EVENT_ENUM.ENUM_ALERT]: {},
    };
    let eventInfo = _slide?.eventInfo || []; //事件数组
    let eventPerson = {}; //处理人
    let eventNum = {}; //事件对象关系-事件数量
    if (eventInfo.length > 0) {
      eventInfo.forEach((_element) => {
        if (
          EVENT_FLOAT_ENUM[_element.eventType] &&
          !EVENT_FLOAT_ENUM[_element.eventType]?.name &&
          !eventNum[_element.eventType]
        ) {
          EVENT_FLOAT_ENUM[_element.eventType] = { ..._element };
          eventNum[_element.eventType] = 1;
          if (eventPerson.name === undefined && _element?.name?.length > 0) {
            eventPerson = { ..._element };
          }
        } else {
          eventNum[_element.eventType] = eventNum[_element.eventType] + 1;
        }
      });
    }
    return (
      <div className={styles.martFloat}>
        <div className={styles.martTitle}>
          <div>
            <span style={{ color: STATUS_ENUM[_slide?.state]?.color || '' }}>
              {_slide?.name || ''}
            </span>
            {_slide?.eventInfo &&
            _slide?.eventInfo.find((_e) => _e.eventType === EVENT_ENUM.ENUM_XDYX) ? (
              <MyIcon
                type={MOLD_ENUM[EVENT_ENUM.ENUM_XDYX]?.iconType || ''}
                className={MOLD_ENUM[EVENT_ENUM.ENUM_XDYX]?.styleText || ''}
              />
            ) : null}
          </div>
          <div className={styles.martTitle_realState}>{_slide?.realState || ''}</div>
        </div>
        <div className={styles.martAllEvent}>
          {Object.keys(EVENT_FLOAT_ENUM).map((bal, index) => {
            let itemObj = EVENT_FLOAT_ENUM[bal];
            if (!eventNum[bal]) return;
            return (
              <Fragment key={index}>
                <div className={styles.martEvent}>
                  <div>
                    <span style={{ background: EVENT_MARKER_LABEL_ICON[bal]?.color }}>
                      {EVENT_MARKER_LABEL_ICON[bal]?.name || ''}
                    </span>
                    {eventNum[bal] || 0}
                  </div>
                  <div className={styles.martContent}>{itemObj?.content || ''}</div>
                </div>
              </Fragment>
            );
          })}
          {eventPerson?.name && (
            <div className={styles.martFloatBottom}>
              <div>
                {' '}
                处理人:<span className={styles.martPerson}>{eventPerson?.name || ''}</span>
              </div>
              <div>
                <img src={eventPerson?.avatar || ''} />{' '}
              </div>
            </div>
          )}
        </div>
        <div className={styles.martBottom}>
          {Object.values(_slide?.modelInfo || {}).map((bal, index) => {
            return (
              <div className={styles.wind} key={index}>
                <div>
                  <div>{bal?.name || ''}</div>
                  {bal?.key === MOLD_BOTTOM_ENUM.MOLD_BOTTOM_GONG ||
                    (bal?.key === 'active_power' && (
                      <ScheduleStip val={_slide?.powerPercentage || 0} size={'large'} />
                    ))}
                </div>
                <div>
                  {isEmpty(_slide[bal?.key] || '')}
                  <span>{bal?.unit || ''}</span>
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
        onClick={() => handelTab({ slide: val })}
        onDoubleClick={() => {
          handelDoubleTab({ slide: val });
        }}
        id="ModSingel"
      >
        {!STATUS_ENUM[val?.state || '']?.allBord && (
          <div
            style={{ background: STATUS_ENUM[val?.state]?.leftColor || '' }}
            className={styles.contentLeft}
          />
        )}
        <div className={styles.content} style={{ fontSize: `${Math.ceil(width / 11)}px` }}>
          <div className={styles.listTop}>
            <div className={styles.title}>{val?.name || ''}</div>
            <div className={styles.topRight}>
              {val?.iconEvent &&
                val?.iconEvent.map((v, index) => (
                  <MyIcon
                    type={MOLD_ENUM[v]?.iconType || ''}
                    className={MOLD_ENUM[v]?.styleText || ''}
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

ModSingel.propTypes = {
  val: PropTypes.object,
  handelTab: PropTypes.func,
  width: PropTypes.number,
  singelShow: PropTypes.string,
  handelDoubleTab: PropTypes.func,
};
