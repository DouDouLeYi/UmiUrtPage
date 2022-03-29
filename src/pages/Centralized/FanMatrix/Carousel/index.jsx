import React, { useState, useRef, Fragment, useEffect } from 'react';
import styles from './style.less';
import _ from 'lodash';
import Empty from '#/components/Empty/index';
import ModSingel from '../components/modSingel';
import Header from '../TRDraught/Header';
import QueueAnim from 'rc-queue-anim';
import { draught } from '../draught';
import { ImageRes } from '@/assets/img/control/index';
import { useMount, useUnmount, useInterval, useSetState } from 'ahooks';
import { MATRIX_FAN_OPERATE_ENUM } from '../TRDraught/helper';
import { itemSize } from '../helper';
import emitter from '#/utils/events';
import PropTypes from 'prop-types';

let timer = null;

const CarouselC = (props) => {
  const [autoplaySpeed] = useState(props.autoplaySpeed || 1000 * 3);
  const [modSingelSize, setModSingelSize] = useState(null);
  const [list, setList] = useState(null);
  const [_index_, setIndx] = useState(0);
  const [flag, setFlag] = useSetState(1);
  const carousel = useRef(null);

  useEffect(() => {
    let listen = () => {
      setFlag(flag + 1);
    };
    emitter.on('fanMatrixMqtt', listen);
    return () => {
      emitter.off('fanMatrixMqtt', listen);
    };
  }, []);

  const setAutoplay = async (play = false) => {
    if (play) {
      timer = setTimeout(() => {
        carousel?.current?.autoPlay();
      }, 1000);
    } else {
      await carousel?.current?.innerSlider?.pause('paused');
    }
  };

  useMount(async () => {
    const modSingelSize1 = itemSize(draught.reactSize, true);
    setModSingelSize(modSingelSize1);
    let wNum = Math.floor(draught.reactSize.width / modSingelSize1.width),
      hNum = Math.floor((draught.reactSize.height - 44) / modSingelSize1.height) + 1;
    let num = wNum * hNum,
      filterRectangleList = draught?.filterRectangleList || [],
      list1 = {};
    await _.map(filterRectangleList, (_t, _i) => {
      let pageKey = Math.floor(_i / num);
      list1[pageKey] = [].concat(list1[pageKey] || [], [_t]);
    });
    list1 = await _.map(list1, (_t) => {
      return _.chunk([..._t], wNum);
    });
    setList(list1);
    await setAutoplay(true);
  });

  useUnmount(() => {
    clearTimeout(timer);
    timer = null;
  });

  useInterval(() => {
    if (_index_ >= list?.length - 1) {
      setIndx(0);
    } else {
      let ind = _index_;
      ind += 1;
      setIndx(ind);
    }
  }, autoplaySpeed);

  const renderLiseSlide = (dom) => {
    return (
      <div key={_index_} className={`${styles.carousel_slide}`}>
        {dom}
      </div>
    );
  };

  const renderPageSlide = (slist = [], isCarousel) => {
    return slist.map((val, index) => {
      return (
        <div className={`${styles.csw_slide}`} key={index}>
          {val.map((_t, _i) => {
            return (
              <Fragment key={`re${_i}`}>
                <ModSingel
                  val={draught.dataObj.get(_t)}
                  isCarousel={isCarousel}
                  height={modSingelSize.height}
                  width={modSingelSize.width}
                  key={val}
                />
              </Fragment>
            );
          })}
        </div>
      );
    });
  };

  const renderQueueAnim = (slist = []) => {
    let isCarousel = false;
    return (
      <div
        className={`${styles.carousel_slide_wrap} ${
          isCarousel ? styles.carousel_slide_otherwrap : ''
        }`}
      >
        <QueueAnim
          className={`${styles.animate_wrap}`}
          type={['left', 'right']}
          ease={['easeOutQuart', 'easeInOutQuart']}
        >
          {renderPageSlide(slist, isCarousel).map((_t, _i) => (
            <div key={_i}>{_t}</div>
          ))}
        </QueueAnim>
      </div>
    );
  };

  const emptyDom = () => {
    return (
      <Empty isBorder={false} isLight={true} icon={ImageRes.work_empty} description="暂无数据" />
    );
  };

  const renderCarouselDOM = () => {
    if (list) {
      let domList = renderQueueAnim(list[_index_]);
      return renderLiseSlide(domList);
    }
    return emptyDom();
  };

  return (
    <div className={`${styles.carousel}`}>
      <Header
        dataObj={draught?.quantumObj || {}}
        selectArray={draught?.filterArr || []}
        viewType={MATRIX_FAN_OPERATE_ENUM.MATRIX_FAN_OPERATE_RECTANGLE}
        totalNumber={draught?.rectangleList?.length || 0}
      />
      {renderCarouselDOM()}
    </div>
  );
};
CarouselC.propTypes = {
  autoplaySpeed: PropTypes.any,
};

export default CarouselC;
