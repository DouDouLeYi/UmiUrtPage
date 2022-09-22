import React, { memo } from 'react';
import { isEmptyString } from '@/pages/Centralized/helper';
import PropTypes from 'prop-types';
import { Spin, Tooltip } from 'antd';
import Empty from '#/components/Empty/index';
import { ImageRes } from '@/assets/img/control/index';
import styles from './index.less';

function MessageList({
  data = [],
  textRight = false, // textRight：字体水平右对齐
  leftWidth = 67, // leftWidth: 左边宽度
  rightWidth = 33, // rightWidth: 右边宽度
  titleSize = 20, // titleSize: 标题字体大小
  describeiSize = 12, // describeiSize: 描述字体大小
  isLoading = false,
  errorMsg = '',
  showPointer = true,
  listHeight = 12.5,
  showDecimals = false, // 是否展示原始数据
}) {
  const onRender = (val, index) => {
    if ((index + 1) % 2 === 0) {
      return (
        <dl style={{ width: `${rightWidth}%` }} key={index}>
          <dt style={{ textAlign: textRight ? 'right' : null, fontSize: `${titleSize}px` }}>
            {isEmptyString(val, showDecimals).length > 9 && showPointer ? (
              <Tooltip
                placement="left"
                title={isEmptyString(val, showDecimals)}
                color="#434343"
                overlayStyle={{ fontSize: '12px' }}
              >
                <span style={{ cursor: 'pointer' }}>{isEmptyString(val, showDecimals)}</span>
              </Tooltip>
            ) : (
              <span style={{ cursor: showPointer ? 'pointer' : null }}>
                {isEmptyString(val, showDecimals)}
              </span>
            )}
          </dt>
          <dd style={{ textAlign: textRight ? 'right' : null, fontSize: `${describeiSize}px` }}>
            {val.name}
          </dd>
        </dl>
      );
    } else {
      return (
        <div style={{ width: `${leftWidth}%`, height: `${listHeight}%` }} key={index}>
          <dl style={{ width: '60%', height: '100%' }}>
            {isEmptyString(val, showDecimals).length > 13 && showPointer ? (
              <Tooltip
                placement="right"
                title={isEmptyString(val, showDecimals)}
                color="#434343"
                overlayStyle={{ fontSize: '12px' }}
              >
                <dt style={{ fontSize: `${titleSize}px` }}>
                  <span style={{ cursor: 'pointer' }}>{isEmptyString(val, showDecimals)}</span>
                </dt>
              </Tooltip>
            ) : (
              <dt style={{ fontSize: `${titleSize}px` }}>
                <span style={{ cursor: showPointer ? 'pointer' : null }}>
                  {isEmptyString(val, showDecimals)}
                </span>
              </dt>
            )}
            <dd style={{ fontSize: `${describeiSize}px` }}>{val.name}</dd>
          </dl>
        </div>
      );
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
    <div className={styles.messageList_wrap}>
      {isLoading ? (
        <div className={styles.messageList_wrap_spin}>
          <Spin spinning={isLoading} className={styles.spin} />
        </div>
      ) : data?.length ? (
        data.map((val, index) => {
          return onRender(val, index);
        })
      ) : (
        _onEmptyRender()
      )}
    </div>
  );
}

MessageList.propTypes = {
  data: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  textRight: PropTypes.bool,
  leftWidth: PropTypes.number,
  rightWidth: PropTypes.number,
  titleSize: PropTypes.number,
  describeiSize: PropTypes.number,
  isLoading: PropTypes.bool,
  errorMsg: PropTypes.string,
  showPointer: PropTypes.bool,
  listHeight: PropTypes.number,
};

export default memo(MessageList);
