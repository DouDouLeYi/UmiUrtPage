import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { MATRIX_FAN_STATE, MATRIX_FAN_OPERATE_ENUM, MATRIX_FAN_EVENTINFO } from '../helper';
import { EVENT_MARKER_LABEL_ICON } from '@/pages/Centralized/AirForce/helper';
import { iconUrl } from '@/pages/helper';
import { createFromIconfontCN } from '#/utils/antdIcons';
import styles from './index.less';

const MyIcon = createFromIconfontCN({
  scriptUrl: iconUrl,
});

const Header = ({
  totalNumber = 0,
  onChange = () => {},
  selectArray = [],
  dataObj = {},
  viewType = '',
  isViewType = true,
  handelNum,
}) => {
  const [TAB_ARRAY] = useState([
    { type: MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE, icon: 'iconFrame' },
    { type: MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_LINE, icon: 'iconGroup1639' },
  ]);

  return (
    <div className={styles.container}>
      <div className={styles.draught_fan}>
        风机<span>({totalNumber})</span>
      </div>
      <div className={styles.left}>
        {MATRIX_FAN_STATE.map((val) => {
          let isClick = false;
          let bg = '';
          if (MATRIX_FAN_STATE.findIndex((v) => v.type === selectArray[0]) >= 0) {
            isClick = selectArray.length ? selectArray[0] !== val?.type : false;
            bg = selectArray.length && selectArray[0] === val?.type ? val.bg : '';
          }
          return (
            <div
              key={`x${val.type}`}
              style={{ background: bg }}
              className={`${styles.state_box} ${isClick ? styles.disable : ''} ${
                bg ? styles.actived : ''
              }`}
              onClick={() => onChange('state', val.type, dataObj[val.type] || 0)}
            >
              <div className={styles.dot} style={{ backgroundColor: val.color }} />
              <div className={styles.title}>{val.name}</div>
              <div className={styles.number}>{dataObj[val.type] || 0}</div>
            </div>
          );
        })}
      </div>
      <div className={styles.right}>
        <div className={styles.rightBox}>
          {MATRIX_FAN_EVENTINFO.filter((n) => dataObj[n]).length ? (
            <div className={styles.draught_fan}>事件</div>
          ) : (
            ''
          )}
          {MATRIX_FAN_EVENTINFO.map((val) => {
            const itemCell = EVENT_MARKER_LABEL_ICON[val];
            let isClick = false;
            if (MATRIX_FAN_EVENTINFO.findIndex((v) => v === selectArray[0]) >= 0) {
              isClick = selectArray.length ? selectArray[0] !== val : false;
            }
            if (!dataObj[val]) {
              return '';
            }
            return (
              <div
                key={val}
                className={`${styles.reminder_wrap} ${isClick ? styles.disable : null}`}
              >
                <div
                  className={styles.reminder_wrap_left}
                  onClick={() => onChange('event', val, dataObj[val] || 0)}
                >
                  <MyIcon
                    className={styles.menuIcon}
                    type={itemCell?.eventIcon}
                    style={{ color: itemCell?.color }}
                  />
                  <div className={styles.reminder_title}>{itemCell?.name}</div>
                </div>
                <div
                  className={styles.reminder_number}
                  style={{ color: itemCell?.color }}
                  onClick={() => handelNum && handelNum(val)}
                >
                  {dataObj[val] || 0}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {isViewType ? (
        <ol>
          {TAB_ARRAY.map((val, index) => (
            <li
              key={index}
              className={viewType === val.type ? styles.selectStyle : ''}
              onClick={() => onChange('viewType', val.type)}
            >
              <MyIcon
                style={{ color: viewType === val.type ? '#18A0FB' : '#FFFFFF', fontSize: '14px' }}
                type={val.icon}
              />
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
};

Header.propTypes = {
  title: PropTypes.string,
  viewType: PropTypes.string,
  totalNumber: PropTypes.number, //总条数
  dataObj: PropTypes.object, //渲染的数据
  onChange: PropTypes.func, //三个筛选的事件
  selectArray: PropTypes.array,
  handelNum: PropTypes.func,
  isViewType: PropTypes.bool,
};

export default Header;
