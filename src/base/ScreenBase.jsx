import React from 'react';
import TMainBasePage from '#/base/TMainBasePage';
import ChildIframe from '@/components/ChildIframe';
import styles from './index.less';
import Message from '#/components/Message';
import Websocket from 'react-websocket';
import moment from 'moment';
import { toggleFull } from '@/utils/useFullscreen';

export default class ScreenBase extends TMainBasePage {
  refWebsocket = React.createRef();
  constructor(props) {
    super(props);
    this._isTRSpinLoading_ = false;
    this.id = '';
    this.uuid = `${Math.random()
      .toString(16)
      .substr(2, 7)}${moment().valueOf()}`;
    this.url = ``;
  }
  componentDidMount() {
    document.addEventListener('fullscreenchange', this.onFullscreenchange.bind(this));
  }

  onFullscreenchange() {
    if (!document.fullscreenElement) {
      this.onSendMessage({
        data: { event: 'onFullChange', data: { uid: this.uuid } },
        event: 'broadcast',
      });
    }
  }

  componentWillUnmount() {
    document.removeEventListener('fullscreenchange', this.onFullscreenchange.bind(this), false);
  }

  fullScreenChange = () => {
    //全屏方法
    let content = document.getElementById('callback');
    content && toggleFull(content);
  };

  handleData(meStr) {
    //接收消息
    try {
      let mes = JSON.parse(meStr);
      const uidStr = mes.data?.uid;
      if (uidStr.includes('uid') && uidStr.includes(this.uuid)) {
        this.onMesssage(mes);
      }
    } catch (e) {}
  }

  onMesssage() {}

  onOpen() {
    //dataV设置配置
  }

  onSendMessage(obj) {
    try {
      this.refWebsocket?.current?.sendMessage(JSON.stringify(obj));
    } catch (e) {
      Message.error('发送失败');
    }
  }

  onBeforRender() {}

  render() {
    this.onBeforRender();
    return (
      <div id={'callback'} className={styles.con}>
        <ChildIframe id={this.id} url={this.url} />
        <Websocket
          protocol="echo-protocol"
          ref={this.refWebsocket}
          onMessage={this.handleData.bind(this)}
          onOpen={this.onOpen.bind(this)}
          debug={false}
          reconnect
          url={'wss://websocket.gw-greenenergy.com/echo-protocol'}
        />
      </div>
    );
  }
}
