import React, { useRef, useEffect, Fragment } from 'react';
import { Carousel } from 'antd';
import { useUpdateEffect } from 'ahooks';
import { getSwiperEcharts } from './helper';
import { iconUrl } from '@/pages/helper.js';
import { createFromIconfontCN } from '#/utils/antdIcons';
import _ from 'lodash';
const MyIcon = createFromIconfontCN({ scriptUrl: iconUrl });
import * as echarts from 'echarts';
import styles from './style.less';

//每一个echarts
function CurveEcharts({ changeEcharts, data, id, activeKey, name = '', isUpdate }) {
  const curveRef = useRef('');
  let myCurve = null;

  const getOptionFun = async () => {
    myCurve = echarts.init(curveRef.current);
    let option = getSwiperEcharts([...data.dataList], -30, 5, -30, true, false, name);
    myCurve.setOption(option);
  };

  const _onResize = () => {
    setTimeout(() => {
      myCurve && myCurve.resize();
    }, 500);
  };

  useEffect(() => {
    getOptionFun();
    window.addEventListener('resize', _onResize, false);
    return () => {
      window.removeEventListener('resize', _onResize, false);
    };
  }, []);

  useUpdateEffect(() => {
    getOptionFun();
  }, [isUpdate]);

  return (
    <div className={styles.item_wrap}>
      <div
        className={`${styles.curve_wrap} ${
          activeKey === id || activeKey === null ? '' : styles.zzStyle
        }`}
        ref={curveRef}
        onClick={() => changeEcharts(id)}
      />
    </div>
  );
}

function JKechartsCarousel({}) {
  const carouselRef = useRef(null);

  return (
    <div className={styles.chartsCarousel}>
      <div className={styles.cut_wrap}>
        <MyIcon
          type="iconios-arrow-down"
          className={`${styles.cutStyle} ${state.countProgress === 0 ? styles.disable : ''}`}
          onClick={() => {
            carouselRef.current.prev();
          }}
        />
      </div>
      <div className={styles.carousel_wrap}>
        <Carousel
          ref={carouselRef}
          slidesToShow={6}
          slidesToScroll={6}
          dots={false}
          accessibility={true} //可通过键盘控制
          afterChange={(progress) => {
            (state.countProgress = progress), (state.isNext = progress === state.data.length - 6);
          }}
          infinite={false}
        >
          {state.data.map((item, index) => {
            const _data = _.find(deptList, (_item) => _item?.deptNum === item?.deptNum);
            return (
              <Fragment key={index}>
                <CurveEcharts
                  changeEcharts={changeEcharts}
                  data={{ ...item }}
                  id={item?.deptNum}
                  activeKey={state.activeKey}
                  isUpdate={state.isCurveEchartsUpdate}
                  name={_data?.deptName || ''}
                />
              </Fragment>
            );
          })}
        </Carousel>
      </div>
      <div className={styles.cut_wrap}>
        <MyIcon
          type="iconios-arrow-down1"
          className={`${styles.cutStyle} ${state.isNext ? styles.disable : ''}`}
          onClick={(event) => {
            state.isNext ? event.preventDefault : carouselRef.current.next();
          }}
        />
      </div>
    </div>
  );
}

export default JKechartsCarousel;
