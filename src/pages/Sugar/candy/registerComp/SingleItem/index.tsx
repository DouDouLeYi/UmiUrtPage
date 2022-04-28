import React from 'react';
import styles from './index.less';

interface Iprops {
  hasIcon?: boolean; // 是否存在图标
  leftText?: string; // 左侧文字
  rightText?: string; // 右侧文字
  status?: number; // 状态
  propsStyle?: object; // 属性样式
  style: object; // 样式
  isBorderBottom?: boolean; // 是否有底部边框
  isBorder: boolean; // 是否有边框
  handelType: object; // 状态配置
  statusKey: string; // 状态key
  justifyContent?: string; // 对齐方式
}

const SingleItem = (props: Iprops) => {
  const {
    propsStyle,
    leftText,
    status,
    statusKey = 'status',
    style,
    rightText,
    isBorderBottom,
    isBorder,
    hasIcon,
    handelType = {},
    justifyContent,
  } = props;

  const obj: any = {};

  if (!hasIcon) {
    obj.backgroundColor = handelType?.[props[statusKey] || 'null'];
  }

  if (isBorderBottom) {
    obj.borderBottom = '1px solid gray';
  }
  if (isBorder) {
    obj.border = '1px solid gray';
  }

  return (
    <div
      className={styles.listwrap}
      style={{
        ...propsStyle,
        ...style,
        ...obj,
        ...props,
      }}
    >
      <div
        style={{
          margin: hasIcon ? (justifyContent === 'start' ? '0px 30px' : '0px 22px 0px 0px') : '0',
        }}
      >
        {hasIcon && (
          <i
            style={{
              cursor: 'pointer',
              fontSize: handelType?.[props[statusKey] || 'null']?.fontSize,
              display: 'block',
            }}
            className={handelType?.[props[statusKey] || 'null']?.icon}
          />
        )}
        {leftText}
      </div>
      {isBorder && (
        <div className={hasIcon ? styles.righttext_hasicon : styles.righttext_noicon}>
          {rightText || ''}
        </div>
      )}
      {isBorderBottom && (
        <div>
          {props[props[statusKey]] || '-'}
          <span>A</span>
        </div>
      )}
    </div>
  );
};

export default SingleItem;
