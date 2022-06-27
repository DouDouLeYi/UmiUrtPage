import React, { Component } from 'react';
import style from './index.less';
import moment from 'moment';
import PropTypes from 'prop-types';
import Modal from '@/components/ModalHoc';
import voice_icon from '@/assets/voice.png';
import voice_icon_mute from '@/assets/voice_mute.png';
import { voice } from '@/utils/voice';
import { DEPT_CODE_ENUM } from '@/pages/CentralizedControl/helper';
import { CloseOutlined, LeftOutlined, RightOutlined } from '#/utils/antdIcons';
import { ImageRes } from '@/assets/img/control';
import { controlCodeHocModal } from '@/pages/CentralizedControl/pages/MicroPage/ControlBooth/helper';

const pageType = {
    add: 'add',
    subtract: 'subtract',
  },
  DEVICE_TYPE = {
    generate: '发电设备',
    substation: '变电设备',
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
    Modal.show(
      {
        title: '事件',
        closeIcon: ImageRes.close,
        controlActiveData: {},
        eventSelectData: {
          assetNum: '',
          thirdClass: 'all',
          eliminateStatus: curObj?.eventState || 'all',
          workType: curObj?.eventType || 'all',
        },
        apiParams: {
          eventState: curObj?.eventState || 'all',
          eventType: curObj?.eventType || 'all',
          assetType: 'all',
          deptNum: this.state.deptNum || '',
          modularCode: 'CommonJobTrackingTwoPagesEvent',
        },
        ...controlCodeHocModal.EventEn,
        clear: true,
      },
      controlCodeHocModal.EventEn.children.Comps,
    );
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
    if (!curObj || (showName && !curObj.assetName)) {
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
                curObj.eventState === DEPT_CODE_ENUM.notEliminated
                  ? curObj.createTime || []
                  : curObj?.updateTime || [],
              ).format('YYYY.MM.DD HH:mm:ss')}
            </div>
            <div className={style.content}>
              {curObj.assetName || ''}
              {showName ? '：' : ''}
              {curObj.description}
              {Number(curObj?.actived) ? '动作' : '复归'}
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
