import { Modal } from 'antd';
import { ExclamationCircleOutlined } from '#/utils/antdIcons.js';

const msgConent = function (msg: string) {
  const arr = msg.split('*');
  if (arr.length === 1) {
    return msg;
  }
  return (
    <div>
      {arr.map((item, index) => (
        <div key={index}>{item}</div>
      ))}
    </div>
  );
};

class AlertModal {
  __key__ = '';
  __modal__ = undefined;
  show = (msg: string) => {
    return new Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      this.__key__ = String(Date.now());
      const that = this;
      Modal.confirm({
        title: msgConent(msg),
        centered: true,
        // getContainer: false,
        okText: '确定',
        cancelText: '取消',
        icon: <ExclamationCircleOutlined />,
        onOk() {
          resolve({ index: 1 });
          that.__key__ = '';
        },
        onCancel() {
          resolve({ index: 0 });
          that.__key__ = '';
        },
      });
    });
  };
}

const tAlert = new AlertModal();
export default tAlert;
