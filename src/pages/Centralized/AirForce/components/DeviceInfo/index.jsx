import React, { useState, useEffect } from 'react';
import style from './index.less';
import emitter from '#/utils/events';
import { REVEAL_DATA } from '../../helper';
import { STATIC_PARAMS } from '@/pages/Centralized/helper';
import { statistical } from '@/utils/statistical';
import PropTypes from 'prop-types';
import _ from 'lodash';

const DeviceInfo = ({ reset, reveal = {} }) => {
  let [slideObj, setSlide] = useState({});
  let [revealData, setReveals] = useState({});
  useEffect(() => {
    setReveals(reveal);
  }, [reveal]);
  useEffect(() => {
    reset();
    let listen = (data = []) => {
      reset(data);
    };
    emitter.on('DeviceInfoAMapData', listen);
    return () => {
      emitter.off('DeviceInfoAMapData', listen);
    };
  }, []);
  useEffect(() => {
    let listen = (data) => {
      setSlide(data);
    };
    emitter.on('setReveal', listen);
    return () => {
      emitter.off('setReveal', listen);
    };
  }, []);
  const slideChange = (slide) => {
    if (slide.num === 0) return;

    statistical('风机状态', '点击', slide.name);
    if (slide.type === slideObj?.type) {
      setSlide({});
      emitter.emit('checkReveal', {});
      return;
    }
    setSlide(slide);
    emitter.emit('checkReveal', slide);
  };

  return (
    <div className={style.reveal}>
      {Object.values(revealData).map((item, index) => {
        return (
          <div
            className={`${style.reveal_slide} ${
              Object.keys(slideObj).length && slideObj?.type === item?.type ? style.rsi_check : ''
            }`}
            key={index}
            onClick={() => slideChange(item)}
          >
            <span
              className={`${style.rsi_status}`}
              style={{
                background: item?.color,
              }}
            />
            <span className={style.rsi_name}>{item.name}</span>
            <span className={`${style.rsi_num} ${''}`}>{item?.num || 0}</span>
          </div>
        );
      })}
    </div>
  );
};

class Comp extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      revealData: {},
    };
  }

  handelReset(edata = []) {
    let { data } = this.props;
    let list = edata?.length ? edata : data || [];
    let revealData = JSON.parse(JSON.stringify(REVEAL_DATA));
    _.map(list || [], (_t) => {
      const _state = _t?.deviceData?.state || '';
      if (
        _state &&
        revealData[_state]?.type === _state &&
        STATIC_PARAMS.STATIC_GENERATES.includes(_t.type)
      ) {
        ++revealData[_state].num;
      }
    });
    this.setState({
      revealData,
    });
  }

  render() {
    const { revealData } = this.state;
    return (
      <DeviceInfo
        {...this.props}
        ref={this.control}
        reset={this.handelReset.bind(this)}
        reveal={revealData}
      />
    );
  }
}

export default Comp;

Comp.propTypes = {
  data: PropTypes.array,
  reset: PropTypes.func,
  reveal: PropTypes.object,
};

DeviceInfo.propTypes = {
  reset: PropTypes.func,
  reveal: PropTypes.object,
};
