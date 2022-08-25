import React, { Component } from 'react';
import style from './index.less';
import moment from 'moment';
import PropTypes from 'prop-types';
import Modal from '@/components/ModalHoc';
import voice_icon from '@/assets/voice.png';
import voice_icon_mute from '@/assets/voice_mute.png';
import { voice } from '@/utils/NewVoice';
import AlertModal from '@/pages/CentralizedControl/components/AlertModal';
import { CloseOutlined, LeftOutlined, RightOutlined } from '#/utils/antdIcons';
import { ImageRes } from '@/assets/img/control';
import {
  levelColor,
  topTabType,
  topTabTypeDesc,
} from '@/pages/CentralizedControl/components/AlertModal/helper';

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
    let currentObj = {};
    props.data.forEach((item) => {
      if (!currentObj[item.topic]) {
        currentObj[item.topic] = 1;
      }
    });
    this.state = {
      current: 1,
      data: props.data,
      title: props.title || '故障提示',
      deptNum: props.deptNum,
      typeList: props.TYPE_ENUM || DEVICE_TYPE,
      showName: props?.showName || true,
      showList: this.handleShowList(props.data),
      currentObj,
    };
  }

  handleShowList = (data) => {
    let showList = {};
    data.forEach((item) => {
      if (showList[item.topic]) {
        showList[item.topic].push(item);
      } else {
        showList[item.topic] = [item];
      }
    });
    return showList;
  };

  pageChange = (type, topic) => {
    let { data, currentObj } = this.state;
    let current = currentObj[topic] || 1;
    if (type === pageType.subtract && current > 1) {
      current = current - 1;
    } else if (type === pageType.add && current < data.length) {
      current = current + 1;
    } else if (type === pageType.add && current >= data.length) {
      current = data.length;
    }
    currentObj[topic] = current;
    this.setState({
      currentObj,
    });
  };

  onChange = ({ data, deptNum }) => {
    this.setState({
      data,
      deptNum,
      showList: this.handleShowList(data),
    });
  };

  showModal = (topic) => {
    let topActive = '';
    if (topic === topTabType.security) {
      topActive = topTabType.security;
    }
    Modal.show(
      {
        title: '',
        closeIcon: ImageRes.close,
        controlActiveData: {},
        type: 'realTime',
        clear: true,
        ...this.props,
        showTopTab: true,
        topActive,
      },
      AlertModal,
    );
    voice.destory('', true);
    this.props.changeFaultModal();
  };
  changeFaultModal = (e, topic) => {
    e.stopPropagation();

    const showList = this.state.showList;
    voice.destory(topic);

    delete showList[topic];

    this.setState({
      showList,
    });
    if (!Object.keys(showList).length) {
      this.props.changeFaultModal();
    }
  };

  renderContent = () => {
    const {
      title = '故障提示',
      typeList = [],
      showName = true,
      showList = {},
      currentObj = {},
    } = this.state;
    const { isMute = true } = this.props;
    return (
      <div className={style.faultModalParent}>
        {Object.keys(showList).map((topic, ind) => {
          let showCurrent = currentObj[topic] || 1;
          let data = showList[topic] || [];

          if (showCurrent > data.length) {
            showCurrent = data.length;
          }
          const curObj = showList[topic][showCurrent - 1];
          if (topic === 'securityAlertPopup') {
            if (!curObj) {
              return '';
            }
          } else if (!curObj || (showName && !curObj.assetName)) {
            return '';
          }
          return (
            <div className={style.faultModal} style={{ marginRight: 18 }} key={topic}>
              <div className={style.top} onClick={() => this.showModal(topic)}>
                <div className={style.faultHeader}>
                  <div className={style.tip}>{topTabTypeDesc[topic] || title}</div>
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
                    onClick={(e) => this.changeFaultModal(e, topic)}
                  />
                </div>
                {topic === topTabType.security ? (
                  <div className={style.securityContent}>
                    <div>
                      {curObj.thumbnail ? (
                        <img
                          style={{ width: 75, height: 100 }}
                          src={'data:image/png;base64,' + curObj.thumbnail}
                        />
                      ) : null}
                    </div>
                    <div className={style.securityContent_right}>
                      <div className={style.rightLine1}>
                        <span className={style.deptName}>{curObj.deptName}</span>
                        {curObj.alertClassify ? (
                          <span className={style.tag}>{curObj.alertClassify}</span>
                        ) : (
                          ''
                        )}
                      </div>
                      <div style={{ padding: '7px 0' }}>
                        <span
                          className={style.alertLevel}
                          style={{ ...(levelColor[curObj.alertLevel] || {}) }}
                        >
                          {curObj.alertLevelName}
                        </span>
                      </div>
                      <div>
                        {moment(curObj?.createTime || moment().valueOf()).format(
                          'YYYY-MM-DD HH:mm:ss',
                        )}
                      </div>
                      <div className={style.deptName} style={{ marginTop: 7 }}>
                        {curObj.description}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={style.faultContent}>
                    <div className={style.typeBox}>
                      <div className={style.type}>
                        {(curObj && typeList[curObj.deviceType]) || curObj?.alertClassify || ''}
                      </div>
                      {moment(curObj?.createTime || moment().valueOf).format('YYYY-MM-DD HH:mm:ss')}
                    </div>
                    <div className={style.content}>
                      {curObj.assetName || ''}
                      {showName ? '：' : ''}
                      {curObj.description}
                      {Number(curObj?.actived) ? '动作' : '复归'}
                    </div>
                  </div>
                )}
              </div>
              <div className={style.line} />
              <div className={style.bottom}>
                <div className={style.pagination}>
                  <LeftOutlined
                    style={{ fontSize: 10, marginRight: 10, cursor: 'pointer' }}
                    onClick={() => this.pageChange(pageType.subtract, topic)}
                  />
                  {showCurrent}
                  <div className={style.pagRight}>
                    /{data.length}
                    <RightOutlined
                      style={{ fontSize: 10, marginLeft: 10, cursor: 'pointer' }}
                      onClick={() => this.pageChange(pageType.add, topic)}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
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
