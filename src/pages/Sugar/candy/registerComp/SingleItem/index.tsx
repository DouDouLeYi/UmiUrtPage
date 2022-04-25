import React from 'react';
import styles from './index.less';
import { sugarIcfont } from './helper';

const StyleObj = {
  backgroundColor: {
    conf: {
      1: 'red',
      2: 'green',
    },
    attr: 'status',
  },
};

interface Iprops {
  hasIcon?: boolean; // 是否存在图标
  leftText?: string; // 左侧文字
  rightText?: string; // 右侧文字
  status?: number; // 状态
  propsStyle?: object; // 属性样式
  style: object; // 样式
  isBorderBottom?: boolean; // 是否有底部边框
  isBorder: boolean; // 是否有边框
}

const SingleItem = (props: Iprops) => {
  const {
    propsStyle,
    leftText,
    status,
    style,
    rightText,
    isBorderBottom,
    isBorder,
    hasIcon,
  } = props;

  const obj: any = {};

  if (!hasIcon) {
    Object.keys(StyleObj).forEach((s) => {
      const attr = StyleObj[s]?.attr;
      if (props[attr]) {
        obj[s] = StyleObj[s].conf[props[attr]];
      }
    });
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
          marginRight: hasIcon ? '22px' : '0',
        }}
      >
        {hasIcon && (
          <i
            style={{
              cursor: 'pointer',
              fontSize: sugarIcfont?.[status]?.fontSize,
              display: 'block',
            }}
            className={sugarIcfont?.[status]?.icon}
          />
        )}
        {leftText}
      </div>
      <div className={hasIcon ? styles.righttext_hasicon : styles.righttext_noicon}>
        {rightText || ''}
      </div>
    </div>
  );
};

export default SingleItem;
