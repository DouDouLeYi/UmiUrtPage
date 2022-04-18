import React from 'react';
import styles from './index.less';
import voice_icon from '@/assets/voice.png';
import voice_icon_mute from '@/assets/voice_mute.png';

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
  const { propsStyle, leftText, status, style, rightText, initStyle } = props;

  const obj = {};
  Object.keys(StyleObj).forEach((s) => {
    const attr = StyleObj[s]?.attr;
    if (props[attr]) {
      obj[s] = StyleObj[s].conf[props[attr]];
    }
  });
  return (
    <div
      className={styles.listwrap}
      style={{
        ...propsStyle,
        ...style,
        ...obj,
        ...initStyle,
      }}
    >
      <span
        style={{
          marginRight: '10px',
        }}
      >
        {!leftText && (
          <img
            style={{ cursor: 'pointer' }}
            className={style.img}
            src={status === '1' ? voice_icon_mute : voice_icon}
          />
        )}
        {leftText}
      </span>
      <span>{rightText || '暂无'}</span>
    </div>
  );
};

export default SingleItem;
