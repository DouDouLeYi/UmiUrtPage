import React, { Component } from 'react';
import styles from './index.less';
import { Modal } from 'antd';
import TRNotification from '#/utils/notification';
import { CloseOutlined } from '#/utils/antdIcons';
import PropTypes from 'prop-types';
import assetHeader from '@/assets/img/crystalBall/assetHeader.png';
import { ICON } from './pb_icon';

class PreviewComponent extends Component {
  static defaultProps = {
    overnumber: 1,
    data: [],
  };
  constructor(props) {
    super(props);
    this.state = {
      visible: false,
    };
  }
  componentDidMount() {
    this.setState({
      visible: true,
    });
  }

  _onCancel() {
    const { onPress } = this.props;
    this.setState(
      {
        visible: false,
        isHasOver: false,
      },
      () => {
        onPress(0);
      },
    );
  }
  _nodeState(nodeState) {
    switch (nodeState) {
      case 'run':
        return <span style={{ background: '#219653' }}>发电</span>;
      case 'fault':
        return <span style={{ background: '#EB5757' }}>告警</span>;
      case 'shutDown':
        return <span style={{ background: '#F2994A' }}>计划停机</span>;
      case 'standby':
        return <span style={{ background: '#A57CDB' }}>待机</span>;
      case 'comloss':
        return <span style={{ background: '#BDBDBD' }}>通讯中断</span>;
    }
  }
  render() {
    let { data, pvAssetName, nodeState, isMonitor } = this.props;
    let hlx = false;
    if (pvAssetName) {
      if (pvAssetName.indexOf('汇流箱') > -1 && isMonitor) {
        hlx = true;
      } else {
        hlx = false;
      }
    }

    return (
      <Modal
        width={844}
        // height={782}
        bodyStyle={{ padding: 0 }}
        centered
        closable={false}
        footer={null}
        maskClosable={true}
        visible={this.state.visible}
        zIndex={9999}
        onCancel={this._onCancel.bind(this)}
        getContainer={() => document.getElementById('fulldiv')}
      >
        <div className={styles.assetMessage}>
          <div className={styles.header}>
            <div className={styles.left}>
              <img alt="" src={assetHeader} />
              {pvAssetName} {isMonitor ? '' : '资产信息'}
              {data.isShowBlock ? this._nodeState(nodeState) : null}
            </div>
            <CloseOutlined className={styles.close} onClick={this._onCancel.bind(this)} />
          </div>
          <div className={styles.content}>
            {data.child.map((item, ind) => {
              return (
                <ul key={ind}>
                  <p>
                    <img alt="" src={ICON[item.icon]} />
                    {item.title}
                  </p>
                  {Object.keys(item.data).map((key, index) => {
                    return (
                      <li key={index} style={{ width: hlx ? '28%' : '296px' }}>
                        <div className={styles.left}>
                          <span> </span>
                          {key}
                        </div>
                        <span className={styles.right}>
                          {item.data[key] != null ? item.data[key] : '-'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              );
            })}
          </div>
        </div>
      </Modal>
    );
  }
}

class MeteorologicalModal {
  __key__ = '';
  show = (data, pvAssetName, nodeState, isMonitor, overnumber) => {
    return new Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      this.__key__ = String(Date.now());
      TRNotification.add({
        key: this.__key__,
        content: (
          <PreviewComponent
            data={data}
            overnumber={overnumber}
            pvAssetName={pvAssetName}
            isMonitor={isMonitor}
            nodeState={nodeState}
            onPress={() => {
              TRNotification.remove(this.__key__);
              this.__key__ = '';
              resolve();
            }}
          />
        ),
        duration: null,
      });
    });
  };
}

PreviewComponent.propTypes = {
  onPress: PropTypes.func,
  data: PropTypes.object,
  pvAssetName: PropTypes.node,
  nodeState: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  isMonitor: PropTypes.node,
};

const meteorologicalModal = new MeteorologicalModal();
export default meteorologicalModal;
