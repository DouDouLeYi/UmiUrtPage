import React from 'react';
import PropTypes from 'prop-types';
import { ImageRes } from '@/assets/img/control/index';
import { Spin } from 'antd';
import Empty from '#/components/Empty/index';
import { isEmptyString, EVENT_ENUM } from '@/pages/Centralized/helper';
import { OPESTATUS_OBJ } from '@/pages/Centralized/components/Widget/NowData';
import styles from './index.less';
import { MARKER_LABEL_ICON } from '@/pages/Centralized/AirForce/helper';
import { MOLD_BOTTOM_ENUM } from '@/pages/Centralized/FanMatrix/helper';
import ScheduleStip from '@/pages/Centralized/AirForce/components/ScheduleStip';

export default function BoderList({
  arr = [],
  leftSize = 16, //左边字体大小
  rightSize = 20, //右边字体大小
  showBorder = true,
  isLoading = false,
  errorMsg = '',
  listHeight = 10,
}) {
  const handelBool = value => {
    const { status, statusValue, val } = value;
    if (status === 'switch') {
      const _flag = statusValue === val;
      const _style = {
        color: _flag ? '#18A0FB' : '#9DA0A6',
        fontWeight: _flag ? 'bolder' : 'normal',
      };
      return (
        <p>
          <span style={_style}>开</span>
          <span style={_style}>/</span>
          <span
            style={{
              color: _flag ? '#9DA0A6' : '#18A0FB',
              fontWeight: _flag ? 'normal' : 'bolder',
            }}
          >
            关
          </span>
        </p>
      );
    } else if (status === 'lamp') {
      return (
        <img
          src={statusValue === val ? ImageRes.blub_false : ImageRes.blub_true}
          className={styles.blubImg}
        />
      );
    } else {
      return isEmptyString(value);
    }
  };

  const _onEmptyRender = () => {
    return (
      <Empty
        isBorder={false}
        isLight={true}
        icon={ImageRes[errorMsg.length > 0 ? 'system_error' : 'work_empty']}
        description={errorMsg.length > 0 ? errorMsg : '暂无数据'}
      />
    );
  };
  return (
    <div className={styles.boderList_wrap}>
      {isLoading ? (
        <div className={styles.boderList_wrap_spin}>
          <Spin spinning={isLoading} className={styles.spin} />
        </div>
      ) : arr?.length ? (
        arr.map((value, index) => {
          const {
            name,
            status,
            unit,
            code,
            realState,
            val,
            powerPercentage = '',
            limitRun,
          } = value;
          return (
            <dl
              key={`${index}`}
              style={{ height: `${listHeight}%` }}
              className={showBorder && index !== arr.length - 1 ? styles.border_botm : null}
            >
              <dt style={{ fontSize: `${leftSize}px`, display: 'flex', alignItems: 'center' }}>
                <span className={`${styles.title}`}>
                  {name}
                  {code === 'state' && Number(limitRun) ? (
                    <img
                      className={`${styles.xdyx_icon}`}
                      src={MARKER_LABEL_ICON[EVENT_ENUM.ENUM_XDYX].colouURL}
                    />
                  ) : null}
                </span>
                {!status && unit !== '' && code !== 'state' && (
                  <font style={{ zoom: '0.8' }}>({unit})</font>
                )}
                {code === MOLD_BOTTOM_ENUM.MOLD_BOTTOM_GONG && powerPercentage ? (
                  <ScheduleStip size="large" val={powerPercentage} />
                ) : null}
              </dt>
              {code == 'state' ? (
                <div className={styles.status}>
                  <div>
                    <span style={{ backgroundColor: OPESTATUS_OBJ[val]?.color }} />
                  </div>
                  <div className={styles.status_style}> {realState || ''}</div>
                </div>
              ) : (
                <dd style={{ fontSize: `${rightSize}px` }}>{handelBool(value)}</dd>
              )}
            </dl>
          );
        })
      ) : (
        _onEmptyRender()
      )}
    </div>
  );
}

BoderList.propTypes = {
  arr: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  leftSize: PropTypes.number,
  rightSize: PropTypes.number,
  showBorder: PropTypes.bool,
  isLoading: PropTypes.bool,
  errorMsg: PropTypes.string,
  unitSize: PropTypes.number,
  listHeight: PropTypes.number,
  fanSlide: PropTypes.object,
};
