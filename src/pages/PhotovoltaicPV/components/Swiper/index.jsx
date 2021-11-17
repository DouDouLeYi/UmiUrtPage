import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import _ from 'lodash';
import styles from './index.less';
import { useMount, useUnmount, useSetState, useInterval, useHover, useSize } from 'ahooks';

const LIST = [
  {
    val: 1,
    color: 'red',
  },
  {
    val: 2,
    color: 'yellow',
  },
  {
    val: 3,
    color: 'blue',
  },
];
const Swiper = forwardRef((_props, ref) => {
  const [state, setState] = useSetState({
    list: [],
    dotPosition: '', // 指示点位置，false不展示
    interval: null, // 自动播放, 为0不播放
    current: 1,
    posLeft: '0',
  });
  const swiperRef = useRef(null),
    swiperRotationRef = useRef(null),
    size = useSize(swiperRef);

  /**
   * 鼠标移入轮播
   */
  useHover(() => document.getElementById('swiper'), {
    onEnter: () => {
      setState({
        interval: null,
      });
    },
    onLeave: () => {
      setState({
        interval: _props?.interval || 0,
      });
    },
  });

  useInterval(
    () => {
      let current = state?.current + 1,
        posLeft = `-${(current - 1) * size?.width || 0}px`;
      if (current > state?.list?.length) {
        let firstDom = swiperRotationRef?.current?.children[0]?.cloneNode(true); //深克隆
        swiperRotationRef?.current?.appendChild(firstDom);
        let swperLengths = swiperRotationRef?.current?.children?.length || 0;
        swiperRotationRef.current.width = `${swperLengths * size?.width || 0}px`;
        current = 1;
        posLeft = '0';
      }
      setState({
        current,
        posLeft,
      });
    },
    state?.interval,
    { immediate: false },
  );

  useMount(() => {
    setState({
      ...(_props || {}),
      list: LIST,
    });
  });

  useUnmount(() => {});

  useImperativeHandle(ref, () => {
    return {};
  });

  return (
    <div className={styles.swiper} id="swiper" ref={swiperRef}>
      <div
        className={styles.swiper_rotation}
        ref={swiperRotationRef}
        style={{
          transform: `translate(${state?.posLeft || 0})`,
        }}
      >
        {_.map(state?.list || [], (_l, _i) => {
          return (
            <div
              key={_l?.id || _i}
              className={styles.swiper_rotation_slide}
              style={{
                width: size?.width || 0,
                height: size?.height || 0,
              }}
            >
              {_l?.val || ''}
            </div>
          );
        })}
      </div>
      <div
        className={styles.swiper_dot}
        style={{
          [state?.dotPosition || 'bottom']: 14,
        }}
      >
        {_.map(state?.list || [], (_l, _i) => {
          return <div key={_l?.id || _i} className={styles.swiper_dot_slide} />;
        })}
      </div>
    </div>
  );
});
export default Swiper;
