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
  const { propsStyle, text, status, style } = props;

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
        border: '1px solid gray',
        ...propsStyle,
        ...style,
        ...obj,
      }}
    >
      <span
        style={{
          marginRight: '10px',
        }}
      >
        <img
          style={{ cursor: 'pointer' }}
          className={style.img}
          src={status === '1' ? voice_icon_mute : voice_icon}
        />
        {status || '1'}
      </span>
      <span>{text || '暂无'}</span>
    </div>
  );
};

export default SingleItem;
