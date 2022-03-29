import React from 'react';
import ScheduleStip from '@/pages/Centralized/AirForce/components/ScheduleStip';
import { EQUIPMENT_STATUS_INFO } from '@/pages/helper';
import { isEmptyString } from '@/pages/Centralized/helper';
import styles from './style.less';

export const CODE_ENUM = {
  ENUM_PR: 'pr', //pr值
  DEPTCOUNT: 'deptCount', //电厂个数
  ENUM_CURRENT: 'current', //电流
  ENUM_VOLTAGE: 'voltage', //电压
  ENUM_STATUS: 'status', //状态
};

export function ItemRowList(props) {
  const { data = {}, style = {} } = props;
  const { val = '', unit = '', code = '', name = '', powerPercentage = '', desc = '' } = data;
  const { showBorder = false, rowHeight = 20, leftSize = 14, rightSize = 17 } = style;
  const isStatus = code === CODE_ENUM.ENUM_STATUS; //判断字段是否是状态
  const isShow = [CODE_ENUM.ENUM_CURRENT, CODE_ENUM.ENUM_VOLTAGE].includes(code); //如果是电流或者电压
  const isDecimals = [CODE_ENUM.DEPTCOUNT].includes(code); //如果是场站

  const isEmpty = (v) => {
    return v === '' || v == null ? '--' : v;
  };

  //value展示
  const showValue = () => {
    const _value = isEmptyString(data) * 1;
    return !isNaN(_value) ? (isDecimals ? _value : _value.toFixed(2)) : isEmptyString(data);
  };

  return (
    <div
      className={`${styles.ItemRowWrap} ${showBorder && styles.borderStyle}`}
      style={{ height: `${rowHeight}%` }}
    >
      <div className={styles.ItemRowWrap_left} style={{ fontSize: `${leftSize}px` }}>
        <p>{isEmpty(name)}</p>
        {unit ? <font>({unit})</font> : null}
        {/* val 和 powerPercentage 没有值可能是'0' 或者 '' */}
        {/* 额定电流||额定电压/电流||电压 */}
        {isShow && val * 1 && powerPercentage * 1 ? (
          <ScheduleStip val={Math.ceil(((val * 1) / powerPercentage) * 1 * 10)} size={code} />
        ) : null}
      </div>
      <div className={styles.ItemRowWrap_right} style={{ fontSize: `${rightSize}px` }}>
        {code === CODE_ENUM.ENUM_STATUS ? (
          <span style={{ backgroundColor: EQUIPMENT_STATUS_INFO[val || 'run'].statusColor }} />
        ) : null}
        <p>{isStatus ? isEmpty(desc) : showValue()}</p>
      </div>
    </div>
  );
}
