import React from 'react';
import { EQUIPMENT_STATUS_INFO } from '@/pages/helper';
import { ImageRes } from '@/assets/img/control/index';
import { isEmptyString } from '@/pages/Centralized/helper';
import styles from './style.less';

const CODE_ENUM = {
  ENUM_STATUS: 'status', //状态
  ENUM_CHARGESTATUS: 'battary_run', //状态
  ENUM_CURRENT: 'current', //电流
  ENUM_VOLTAGE: 'voltage', //电压
};

const SWITCH_STYLE = {
  //开关样式
  0: { color: '#9DA0A6', fontWeight: 'normal' }, //关
  1: { color: '#18A0FB', fontWeight: 'bolder' }, //开
};

const LAMP_SRC = {
  //红绿灯样式
  0: ImageRes.blub_false, //红
  1: ImageRes.blub_true, //绿
};

export default function JKRowList(props) {
  const { data = {}, style = {}, rowKey = 0, showDecimals = false } = props;
  const { val = '', unitName = '', code = '', name = '', desc = '', objectType = '' } = data;
  const {
    showBorder = false,
    rowHeight = 16,
    leftSize = 14,
    rightSize = 17,
    leftWidth = 69,
    rightWidth = 30,
    rightColor = '#fff',
    bgColro = 'transparent',
  } = style;

  const leftStyle = { width: `${leftWidth}%`, fontSize: `${leftSize}px` };
  const rightStyle = {
    width: `${rightWidth}%`,
    fontSize: `${rightSize}px`,
    color: `${rightColor}`,
  };
  // const isShow = [CODE_ENUM.ENUM_CURRENT, CODE_ENUM.ENUM_VOLTAGE].includes(code); //如果是电流或者电压,显示进度条
  const isStatus = code === CODE_ENUM.ENUM_STATUS; //判断字段是否是状态

  const isEmpty = (v) => {
    return v === '' || v == null ? '--' : v;
  };

  //value展示
  const showValue = () => {
    if (showDecimals) return data.value || data.val || isEmptyString(data, showDecimals);
    const _value = isEmptyString(data) * 1;
    return !isNaN(_value) ? _value.toFixed(2) : isEmptyString(data);
  };

  const handelValue = () => {
    if (objectType === 'switch') {
      return (
        <p>
          <span style={val * 1 ? SWITCH_STYLE['1'] : SWITCH_STYLE['0']}>开</span>
          <span style={val * 1 ? SWITCH_STYLE['1'] : SWITCH_STYLE['0']}>/</span>
          <span style={!(val * 1) ? SWITCH_STYLE['1'] : SWITCH_STYLE['0']}>关</span>
        </p>
      );
    } else if (objectType === 'lamp') {
      return <img src={LAMP_SRC[val]} className={styles.lampStyle} />;
    } else {
      return isStatus ? isEmpty(desc) : showValue();
    }
  };

  return (
    <div
      className={`${styles.ItemRowWrap} ${showBorder && styles.borderStyle}`}
      style={{ height: `${rowHeight}%` }}
    >
      <div
        className={styles.ItemRowWrap_left}
        style={{
          ...leftStyle,
          backgroundColor: `${(rowKey + 1) % 2 === 0 ? bgColro : 'transparent'}`,
        }}
      >
        <p>{isEmpty(name)}</p>
        {unitName ? <font>({unitName})</font> : null}
      </div>
      <div
        className={styles.ItemRowWrap_right}
        style={{
          ...rightStyle,
          backgroundColor: `${(rowKey + 1) % 2 === 0 ? bgColro : 'transparent'}`,
        }}
      >
        {code === CODE_ENUM.ENUM_STATUS ? (
          <span style={{ backgroundColor: EQUIPMENT_STATUS_INFO[val]?.statusColor || '#6CF9F9' }} />
        ) : null}
        <div
          style={{
            color:
              code === 'status' || code === 'battary_run'
                ? EQUIPMENT_STATUS_INFO[val]?.statusColor
                : '#6CF9F9',
          }}
        >
          {handelValue()}
        </div>
      </div>
    </div>
  );
}
