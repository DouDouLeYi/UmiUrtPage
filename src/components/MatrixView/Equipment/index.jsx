import React, { forwardRef, useImperativeHandle, useEffect } from 'react';
import _ from 'lodash';
import styles from './index.less';
import ToolTipHoc from '@/pages/PhotovoltaicPV/components/Tooltip';
import ScheduleStip from '@/pages/Centralized/AirForce/components/ScheduleStip';
import { useMount, useUnmount, useSetState, useDebounceFn } from 'ahooks';
import { STATUS_ENUM, EQUIMENT_ENUM_IMG, ELECTRIX_ENUM } from './helper';
import { EQUIPMENT_STATUS_ENUM, EQUIPMENT_STATUS_INFO, PARTS_ENUM } from '@/pages/helper';
import { BREAKER_STATUS_ENUM } from '@/pages/EnergyScreenMonitoring/helper';
import { ImageRes } from '@/assets/img/control';

const Equipment = forwardRef(
  (
    {
      val,
      singelShow,
      dept,
      parts,
      handelTab,
      handelDoubleTab,
      isShowScheduleStip = true,
      isShowImg = false,
      pagesType = '',
    },
    ref,
  ) => {
    const [state, setState] = useSetState({
      activeEquipment: false,
    });
    const countRef = React.useRef({ number: 0 });
    const emptyText = '- -';
    const _flotationRender = () => {
      const { assetName = emptyText, statusDesc = emptyText } = val?.assetInfo || {};
      const scheduleInfo = Object.values(val?.eventObj || {})[0] || {};
      return (
        <div className={styles.tooltip}>
          <div className={styles.tooltip_top}>
            <div className={styles.tooltip_top_n}>
              <span className={styles.ttn_name}>{assetName || emptyText}</span>
              <span className={styles.ttm_status}>
                (<span>&nbsp;{statusDesc || emptyText}&nbsp;</span>)
              </span>
            </div>
            {Object.keys(val?.eventObj || {}) ? (
              <div className={styles.tooltip_top_event}>
                {Object.keys(val?.eventObj || {}).map((_e) => {
                  const eventSlide = val?.eventObj[_e] || {};
                  const newSlide =
                    Object.values(eventSlide).sort((a, b) => a?.upDataAt - b?.updateAt)[0] || {};
                  return (
                    <div key={_e} className={styles.tte_slide}>
                      <div className={styles.tte_slide_type}>
                        <span
                          style={{
                            background: `${EQUIPMENT_STATUS_INFO[_e]?.bgColor || ''}${
                              EQUIPMENT_STATUS_INFO[_e]?.modalOpacity || 80
                            }`,
                          }}
                        >
                          {EQUIPMENT_STATUS_INFO[_e]?.name || ''}
                        </span>
                        {Object.keys(eventSlide)?.length || 0}
                      </div>
                      <div className={styles.tte_slide_content}>{newSlide?.content || ''}</div>
                    </div>
                  );
                })}
                {scheduleInfo?.name ? (
                  <div className={styles.tte_schedule}>
                    <span />
                    <span>
                      <img
                        className={styles.tte_schedule_img}
                        src={scheduleInfo?.avatar || ''}
                        onError={(event) => (event.target.src = ImageRes.default_head)}
                      />
                      <span className={styles.tte_schedule_name}>
                        处理人：{scheduleInfo?.name || ''}
                      </span>
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className={styles.tooltip_bottom}>
            {_.map(val?.modelInfo?.sort((a, b) => a?.sort - b?.sort) || [], (_m) => {
              return (
                <div className={styles.tooltip_bottom_slide} key={_m?.key}>
                  <span>{_m?.name || ''}:</span>
                  <span>
                    {val?.assetInfo[_m?.key] ? val?.assetInfo[_m?.key] : '--'}
                    {_m?.unit || ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    };

    useImperativeHandle(ref, () => {
      return {
        _flotationRender,
      };
    });

    // 是否选中设备
    useEffect(() => {
      setState({
        activeEquipment:
          JSON.stringify(singelShow) !== '{}' &&
          singelShow?.assetInfo?.assetNum !== val?.assetInfo?.assetNum
            ? true
            : false,
      });
    }, [singelShow]);

    useMount(() => {});

    useUnmount(() => {});

    const renderContent = () => {
      const { listInfo = [], assetInfo = {} } = val;
      const _listInfo = [{ key: 'assetName', sort: 0 }, ...(listInfo || [])].sort(
          (a, b) => a?.sort - b?.sort,
        ),
        isBoxChange = parts?.assetType !== PARTS_ENUM?.BOX_CHANGE?.assetType || '';
      return (
        <div className={styles.equipment_content}>
          {isShowImg && EQUIMENT_ENUM_IMG[assetInfo?.assetType] ? (
            <div className={styles.equipment_content_img}>
              <img
                style={EQUIMENT_ENUM_IMG[assetInfo?.assetType]?.style || {}}
                src={EQUIMENT_ENUM_IMG[assetInfo?.assetType]?.src || ''}
              />
            </div>
          ) : null}
          <div className={styles.equipment_content_box}>
            {_.map(_listInfo || [], (_l, _i) => {
              let inner = emptyText,
                fontSize = '14px',
                code = '';
              switch (_l?.key) {
                case 'statusTag':
                  code = assetInfo.status;
                  fontSize = '12px';
                  inner = assetInfo[_l?.key]?.statusDesc || emptyText;
                  break;
                case 'chargeStatusTag':
                  code = assetInfo.chargestatus;
                  fontSize = '12px';
                  inner = assetInfo[_l?.key]?.chargeStatusDesc || emptyText;
                  break;
                default:
                  inner = _l?.key && (assetInfo[_l?.key] || emptyText);
              }
              const isStateusTag = _l?.key === 'statusTag',
                bgColor =
                  isStateusTag && isBoxChange
                    ? EQUIPMENT_STATUS_INFO[code]?.bgColor || EQUIPMENT_STATUS_INFO.run.bgColor
                    : '';
              return (
                <div className={styles.equipment_content_inner} key={_l?.key || _i}>
                  {!isBoxChange && isStateusTag ? (
                    assetInfo?.childAssetList?.length ? (
                      <div className={styles.eci_line}>
                        {_.map(assetInfo?.childAssetList || [], (_c) => {
                          return (
                            <span
                              className={styles.eci_line_slide}
                              style={{
                                background:
                                  BREAKER_STATUS_ENUM[_c?.status] || BREAKER_STATUS_ENUM.comloss,
                              }}
                            />
                          );
                        })}
                      </div>
                    ) : null
                  ) : (
                    <span
                      style={{
                        fontSize,
                        background: `${bgColor}${EQUIPMENT_STATUS_INFO[code]?.opacity}`,
                        color: EQUIPMENT_STATUS_INFO[code]
                          ? EQUIPMENT_STATUS_INFO[code]?.color
                          : ELECTRIX_ENUM[code]?.color,
                      }}
                      className={`${styles.eci_text} ${
                        isBoxChange && isStateusTag ? styles.eci_smallText : ''
                      } ${_l?.key === 'chargeStatusTag' ? styles.eci_smallHText : ''} ${
                        pagesType === 'energyScreen' ? styles.eci_screentext : ''
                      }`}
                    >
                      {isShowImg
                        ? inner
                        : parts?.assetType === PARTS_ENUM?.ENVIRONMENTAL_TESTER?.code && !_l?.key
                        ? ''
                        : inner}
                      <span className={styles.eci_text_unit}>{_l?.unit || ''}</span>
                    </span>
                  )}
                </div>
              );
            })}
            {isShowScheduleStip && val?.assetInfo?.status === EQUIPMENT_STATUS_ENUM.ENUM_RUN ? (
              <ScheduleStip
                val={Math.ceil((val?.assetInfo?.active_power / val?.assetInfo?.ratePower) * 10)}
                size={'small'}
              />
            ) : null}
          </div>
        </div>
      );
    };

    const clickFun = ({ slide, deptInfo, isDouble = false }) => {
      //设备单击事件
      if (isDouble) {
        handelDoubleTab({ slide, deptInfo });
      } else {
        handelTab({ slide, deptInfo });
      }
    };
    const useClick = useDebounceFn(
      ({ slide, deptInfo }) => {
        clickFun({ slide: slide, deptInfo: deptInfo, isDouble: countRef.current.number > 1 });
        countRef.current.number = 0;
      },
      {
        wait: 500,
      },
    );

    return (
      <div
        className={`
        ${styles.equipment}
        ${STATUS_ENUM[val?.assetInfo?.status]?.border ? styles.equipmentBorder : ''}
        ${STATUS_ENUM[val?.assetInfo?.status]?.className || ''}
        ${
          state.activeEquipment
            ? val?.assetInfo?.status === EQUIPMENT_STATUS_ENUM.ENUM_SHUTDOWN
              ? styles.unCheck
              : styles.unSecond
            : ''
        }
      `}
        style={{
          borderColor: STATUS_ENUM[val?.assetInfo?.status]?.border
            ? STATUS_ENUM[val?.assetInfo?.status]?.color
            : '',
          background: STATUS_ENUM[val?.assetInfo?.status]?.bg
            ? `${STATUS_ENUM[val?.assetInfo?.status]?.color}50`
            : '',
        }}
        onDoubleClick={() => {
          countRef.current.number += 1;
          useClick.run({ slide: val, deptInfo: dept });
        }}
        onClick={() => {
          if (countRef.current.number === 0) {
            countRef.current.number += 1;
          }
          useClick.run({ slide: val, deptInfo: dept });
        }}
      >
        {STATUS_ENUM[val?.assetInfo?.status]?.leftBorder ? (
          <div
            style={{ background: STATUS_ENUM[val?.assetInfo?.status]?.leftColor || '' }}
            className={styles.equipment_leftborder}
          />
        ) : null}
        {renderContent()}
      </div>
    );
  },
);
export default ToolTipHoc(Equipment, styles);
