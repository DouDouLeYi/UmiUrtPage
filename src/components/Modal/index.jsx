import { Modal } from 'antd';
import React from 'react';
import TRNotification from '#/utils/notification';
import styles from './style.less';
import PropTypes from 'prop-types';
import defaultCloseIcon from '@/assets/img/control/close.png';
import { Provider } from 'react-redux';
import { getDvaApp } from 'umi';

class VesselModalComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      isModalVisible: true,
      childNode: null,
    };
  }

  handleCancel = () => {
    const { onPress } = this.props;
    this.setState({
      isModalVisible: false,
    });
    onPress();
  };

  render() {
    // centered 是否垂直居中
    // visible 对话框是否可见
    // maskStyle 遮罩样式
    const {
      closeIcon,
      Comp,
      type = '',
      title = ' ',
      _eventSelectData,
      _otherParams,
      _props,
    } = this.props;
    const { isModalVisible } = this.state;
    let globalProps = { type, _eventSelectData, _otherParams, _props, title };
    return (
      <Provider store={getDvaApp()._store}>
        <Modal
          wrapClassName={styles.MiddleModal_wrap}
          title={title}
          visible={isModalVisible}
          onCancel={this.handleCancel}
          maskClosable={false}
          closeIcon={<img src={closeIcon || defaultCloseIcon} />}
          footer={null}
          centered
          width={'100%'}
          maskStyle={{ background: 'rgba(50, 50, 50, 0.9)', backdropFilter: 'blur(10px)' }}
        >
          <div className={`${styles.modal_content}`}>
            <Comp globalProps={globalProps} />
          </div>
        </Modal>
      </Provider>
    );
  }
}

class dModal {
  __key__ = '';

  show = (params = {}, childNode) => {
    return new Promise((resolve) => {
      // if (this.__key__ !== '') {
      //   return;
      // }
      this.__key__ = String(Date.now());
      TRNotification.add({
        key: this.__key__,
        content: (
          <VesselModalComponent
            {...params}
            childNode={childNode}
            onPress={(reslt) => {
              TRNotification.remove(this.__key__);
              this.__key__ = '';
              resolve(reslt);
            }}
          />
        ),
        duration: null,
      });
    });
  };

  dismiss = () => {
    TRNotification.remove(this.__key__);
    this.__key__ = '';
  };
}

const TemplateModal = new dModal();
export default TemplateModal;

VesselModalComponent.propTypes = {
  onPress: PropTypes.func,
  title: PropTypes.string,
  closeIcon: PropTypes.string,
  Comp: PropTypes.any,
  type: PropTypes.string,
  _eventSelectData: PropTypes.object,
  _otherParams: PropTypes.object,
  _props: PropTypes.object,
};
