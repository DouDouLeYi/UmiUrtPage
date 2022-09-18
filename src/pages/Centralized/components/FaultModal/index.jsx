import React, { Component } from 'react';
import style from './index.less';
import { CloseOutlined, LeftOutlined, RightOutlined } from '#/utils/antdIcons';
import PropTypes from 'prop-types';
import moment from 'moment';
import {
  DEVICE_TYPE,
  SECONDARY_HEAD_STATE,
} from '@/pages/Centralized/AirForce/components/EventFlow/Record/helper';
import Modal from '@/components/ModalHoc';
import EventFlow from '@/pages/Centralized/AirForce/components/EventFlow';
import { voice } from '@/utils/NewVoice';

import voice_icon from '@/assets/voice.png';
import voice_icon_mute from '@/assets/voice_mute.png';

const pageType = {
  add: 'add',
  subtract: 'subtract',
};

class FaultModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      current: 1,
      data: props.data,
      title: props.title || '故障提示',
      deptNum: props.deptNum,
      typeList: props.TYPE_ENUM || DEVICE_TYPE,
      showName: props?.showName || true,
    };
  }

  pageChange = (type) => {
    let { current, data } = this.state;
    if (type === pageType.subtract && current > 1) {
      current = current - 1;
    } else if (type === pageType.add && current < data.length) {
      current = current + 1;
    } else if (type === pageType.add && current >= data.length) {
      current = data.length;
    }
    this.setState({
      current,
    });
  };

  onChange = ({ data, deptNum }) => {
    this.setState({
      data,
      deptNum,
    });
  };

  showModal = (curObj) => {
    let _eventSelectData = {
        eventState: curObj.eventState,
        eventType: curObj.eventType,
        assetType: 'all',
        assetNum: '',
      },
      _otherParams = {
        deptNum: this.state.deptNum,
      },
      _props = {
        equipmentType: 'EventEn',
        pageType: '',
        dicUrl: '/new-control/secondary/console',
      };
    Modal.show({ title: '事件', _eventSelectData, _otherParams, _props, clear: true }, EventFlow);
    this.props.changeFaultModal();
  };
  changeFaultModal = (e) => {
    e.stopPropagation();
    voice.onChangeMute();
    this.props.changeFaultModal();
  };

  renderContent = () => {
    const { data = [], title = '故障提示', typeList = [], showName = true } = this.state;
    const { isMute = true } = this.props;
    let showCurrent = this.state.current;
    if (showCurrent > data.length) {
      showCurrent = data.length;
    }
    const curObj = data[showCurrent - 1];
    if (!curObj || (showName && !curObj.name)) {
      return '';
    }

    return (
      <div className={style.faultModal}>
        <div className={style.top} onClick={() => this.showModal(curObj)}>
          <div className={style.faultHeader}>
            <div className={style.tip}>{title}</div>
            <div style={{ flex: 1 }} />
            {isMute ? (
              <img
                style={{ cursor: 'pointer' }}
                className={style.voiceIcon}
                src={voice.isMute ? voice_icon_mute : voice_icon}
                onClick={(e) => {
                  e.stopPropagation();
                  voice.onChangeMute();
                  this.setState({ a: '34' });
                }}
              />
            ) : null}
            <CloseOutlined
              style={{ cursor: 'pointer' }}
              onClick={(e) => this.changeFaultModal(e)}
            />
          </div>
          <div className={style.faultContent}>
            <div className={style.typeBox}>
              <div className={style.type}>
                {(curObj && typeList[curObj.deviceType]) || curObj?.alertClassify || ''}
              </div>
              {moment(
                curObj.eventState === SECONDARY_HEAD_STATE.notEliminated
                  ? curObj.createAt || []
                  : curObj?.updateAt || [],
              ).format('YYYY.MM.DD HH:mm:ss')}
            </div>
            <div className={style.content}>
              {curObj.name || ''}
              {showName ? '：' : ''}
              {curObj.content}
              {curObj?.disPlay !== '1'
                ? `状态：${
                    curObj.eventState === SECONDARY_HEAD_STATE.notEliminated ? '动作' : '复归'
                  }`
                : ''}
            </div>
          </div>
        </div>
        <div className={style.line} />
        <div className={style.bottom}>
          <div className={style.pagination}>
            <LeftOutlined
              style={{ fontSize: 10, marginRight: 10, cursor: 'pointer' }}
              onClick={() => this.pageChange(pageType.subtract)}
            />
            {showCurrent}
            <div className={style.pagRight}>
              /{data.length}
              <RightOutlined
                style={{ fontSize: 10, marginLeft: 10, cursor: 'pointer' }}
                onClick={() => this.pageChange(pageType.add)}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  render() {
    return this.renderContent();
  }
}

FaultModal.propTypes = {
  changeFaultModal: PropTypes.func,
  data: PropTypes.array,
  deptNum: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  title: PropTypes.string,
  TYPE_ENUM: PropTypes.array,
  showName: PropTypes.bool,
};

export default FaultModal;
