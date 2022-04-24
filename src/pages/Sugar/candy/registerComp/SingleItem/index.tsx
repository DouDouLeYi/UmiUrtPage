import React from 'react';
import styles from './index.less';
import { sugarIcfont, SugarIcfont_hardPlaten } from './helper';

const StyleObj = {
  backgroundColor: {
    conf: {
      1: 'red',
      2: 'green',
    },
    attr: 'status',
  },
};

const SingleItem = (props) => {
  const { propsStyle, leftText, status, style, rightText, isBorderBottom, isBorder } = props;

  const obj: any = {};
  Object.keys(StyleObj).forEach((s) => {
    const attr = StyleObj[s]?.attr;
    if (props[attr]) {
      obj[s] = StyleObj[s].conf[props[attr]];
    }
  });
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
      <span
        style={{
          marginRight: '22px',
        }}
      >
        {!leftText && (
          <i
            style={{ cursor: 'pointer', fontSize: '30px', display: 'block' }}
            className={sugarIcfont[status]}
          />
        )}
        {leftText}
      </span>
      <span>{rightText || '暂无'}</span>
    </div>
  );
};

export default SingleItem;
