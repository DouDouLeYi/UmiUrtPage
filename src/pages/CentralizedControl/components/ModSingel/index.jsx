import React, { Component, Fragment } from 'react';
import styles from './index.less';
import { iconUrl } from '@/pages/helper';
import { STATUS_ENUM, isEmpty } from './helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import { currency } from '@/pages/CentralizedControl/js/currency';
import {
  FAN_STATUS_ENUM,
  MARKER_LABEL_ICON,
  SecondPagesCodeStyleModal,
  DEPT_CODE_ENUM,
  REVEAL_DATA,
  MARKER_INFO_EVENT_LIST,
} from '@/pages/CentralizedControl/helper';
import ToolTipHoc from '@/components/TooltipHoc';
import ScheduleStip from '@/pages/CentralizedControl/components/ScheduleStip';
import hocModal from '@/components/ModalHoc';
import { ImageRes } from '@/assets/img/control';
import { sideCodeModal } from '@/pages/CentralizedControl/pages/Side/helper';
import _ from 'lodash';

const MyIcon = createFromIconfontCN({
    scriptUrl: iconUrl,
  }),
  calculationModal = {
    P: {
      divisor: 'P',
      coverDivisor: 'rated_P',
    },
    Ia: {
      divisor: 'Ia',
      coverDivisor: 'EDDL',
    },
    Ua: {
      divisor: 'Ua',
      coverDivisor: 'EDDY',
    },
  };

class ModSingel extends Component {
  constructor(props) {
    super(props);
    this.clickTime = null;
    this.clickBool = false;
    this.state = {};
  }

  // 设备双击
  handleDoubleTab = (obj = {}) => {
    hocModal.show(
      {
        title: ' ',
        closeIcon: ImageRes.close,
        type: '',
        ...this.props,
        style: SecondPagesCodeStyleModal?.asset?.style || {},
        activeTab: { ...(sideCodeModal?.asset?.sssj || {}) },
        tabs: { ...(sideCodeModal?.asset || {}) },
        activeAsset: obj,
      },
      obj?.thirdClass === DEPT_CODE_ENUM.G0001
        ? SecondPagesCodeStyleModal?.StationMonitor?.Com
        : SecondPagesCodeStyleModal?.CenterMonitor?.Com,
    );
  };

  _flotationRender = (slide) => {
    let eventPerson = {};
    if (slide?.eventObj?.fault?.length) {
      eventPerson = currency?.eventObj[slide?.eventObj?.fault[slide?.eventObj?.fault?.length - 1]];
    }
    if (!slide?.assetNum) return;
    return (
      <div className={styles.martFloat}>
        <div className={styles.martTitle}>
          <div>
            <span style={{ color: STATUS_ENUM[slide?.manageStatus]?.color || '' }}>
              {slide?.assetName || ''}
            </span>
            {slide?.eventObj?.limitRun?.length ? (
              <MyIcon
                type={MARKER_LABEL_ICON?.limitRun?.iconName || ''}
                className={styles.allIcon}
                style={{
                  color: MARKER_LABEL_ICON?.limitRun?.color || '',
                  border: `1px solid ${MARKER_LABEL_ICON?.limitRun?.color || ''}`,
                }}
              />
            ) : null}
          </div>
          <div className={styles.martTitle_realState}>{slide?.statusDesc || ''}</div>
        </div>
        <div className={styles.martAllEvent}>
          {Object.keys(MARKER_INFO_EVENT_LIST).map((bal) => {
            const eventCount = (slide?.eventObj[bal] && slide?.eventObj[bal]?.length) || 0;
            if (!eventCount) return;
            return (
              <Fragment key={bal}>
                <div className={styles.martEvent}>
                  <div>
                    <span style={{ background: MARKER_INFO_EVENT_LIST[bal]?.color }}>
                      {MARKER_INFO_EVENT_LIST[bal]?.name || ''}
                    </span>
                    {eventCount}
                  </div>
                  <div className={styles.martContent}>
                    {currency?.eventObj[slide?.eventObj[bal][eventCount - 1]]?.description || ''}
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
          {Object.values(slide?.modelInfo || {}).map((bal) => {
            return (
              <div className={styles.wind} key={bal?.label}>
                <div>
                  <div>{bal?.name || ''}</div>
                  {/*实际有功功率*/}
                  {Object.keys(calculationModal)?.includes(bal?.label) &&
                  slide[calculationModal[bal?.label]?.coverDivisor] ? (
                    <ScheduleStip
                      val={Math.ceil(
                        (slide[bal?.label] / slide[calculationModal[bal?.label]?.coverDivisor]) *
                          10,
                      )}
                      size={'large'}
                    />
                  ) : null}
                </div>
                <div>
                  {isEmpty(slide[bal?.label] || '')}
                  <span>{bal?.unitName || ''}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  renderListCenterSlide = (obj = {}, val = {}) => {
    switch (obj?.label) {
      case 'eventList':
        return Object.keys(val?.eventObj || {})?.length ? (
          <div className={styles.listCenter_slide_right}>
            {Object.keys(MARKER_LABEL_ICON)?.map((v, index) => {
              if (!val?.eventObj[v]?.length) return;
              return (
                <MyIcon
                  type={MARKER_LABEL_ICON[v]?.iconName || ''}
                  className={styles.allIcon}
                  style={{
                    color: MARKER_LABEL_ICON[v]?.color || '',
                    border: `1px solid ${MARKER_LABEL_ICON[v]?.color || ''}`,
                    width: '14px',
                    height: '14px',
                  }}
                  key={index}
                />
              );
            })}
          </div>
        ) : null;
        break;
      case 'statusDesc':
        return (
          <div
            className={styles.listCenter_slide_status}
            style={{
              background: `${REVEAL_DATA[val?.manageStatus]?.color || ''}40`,
              color: `${REVEAL_DATA[val?.manageStatus]?.color || ''}`,
            }}
          >
            {isEmpty(val?.statusDesc || '')}
            {obj?.unitName ? <span>{obj?.unitName}</span> : null}
          </div>
        );
        break;
      default:
        return (
          <div
            className={styles.listCenter_slide_name}
            style={{
              color:
                obj?.label === 'assetName'
                  ? `${STATUS_ENUM[val?.manageStatus || '']?.color || ''}`
                  : '',
            }}
          >
            {obj?.label ? isEmpty(val[obj?.label] || '') : ''}
            {obj?.unitName ? <span>{obj?.unitName}</span> : null}
          </div>
        );
    }
  };

  renderList = () => {
    const { val = {}, handelTab, width, singelShow } = this.props;
    let isCheck = val?.assetNum && singelShow === val.assetNum;
    return (
      <div
        className={[
          styles.contentList,
          STATUS_ENUM[val?.manageStatus || '']?.name || '', //风机运行状态
          singelShow && singelShow.length
            ? !isCheck
              ? val?.manageStatus === FAN_STATUS_ENUM.FAN_STATUS_ENUM_WRONG_PLAN_SHUT_DOWN
                ? styles.unCheck
                : styles.unSecond
              : ''
            : '', //判断点击灰暗状态
        ].join(' ')}
        onClick={() => {
          this.clickTime = setTimeout(() => {
            if (this.clickBool) {
              this.clickBool = false;
              clearTimeout(this.clickTime);
              return;
            }
            handelTab(val);
          }, 200);
        }}
        onDoubleClick={() => {
          this.clickBool = true;
          this.handleDoubleTab(val);
        }}
        id="ModSingel"
      >
        {!STATUS_ENUM[val?.manageStatus || '']?.allBord ? (
          <div
            style={{ background: STATUS_ENUM[val?.manageStatus]?.leftColor || '' }}
            className={styles.contentLeft}
          />
        ) : null}
        <div className={styles.content} style={{ fontSize: `${Math.ceil(width / 11)}px` }}>
          <div className={styles.listCenter}>
            {_.chunk(val?.listInfo || [], 2)?.map((l, i) => {
              return (
                <div className={styles.listCenter_chunk} key={i}>
                  {l?.map((v) => {
                    return (
                      <div key={v?.label} className={styles.listCenter_slide}>
                        {this.renderListCenterSlide(v, val)}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
          {val?.manageStatus === FAN_STATUS_ENUM.FAN_STATUS_ENUM_RUN &&
          val[calculationModal.P.coverDivisor] ? (
            <ScheduleStip
              val={Math.ceil(
                (val[calculationModal.P.divisor] / val[calculationModal.P.coverDivisor]) * 10,
              )}
              size={'small'}
            />
          ) : null}
        </div>
      </div>
    );
  };

  render() {
    return this.renderList();
  }
}
export default ToolTipHoc(ModSingel, styles);
