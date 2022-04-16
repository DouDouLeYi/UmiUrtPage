import React, { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification';
import { Modal } from 'antd';

function OpenModal(props) {
  const [visible, setVisible] = useState(true);
  const [dataSource, setDataSource] = useState([]);
  useEffect(() => {
    setDataSource(props.dataSource);
  }, [props.dataSource]);
  const handleOk = () => {
    setVisible(false);
    props.onPress(dataSource);
  };
  const handleCancel = () => {
    setVisible(false);
    props.onPress(null);
  };

  return (
    <Modal title={''} visible={visible} onOk={handleOk} onCancel={handleCancel} width={670}>
      OpenModal
    </Modal>
  );
}

class OpenModalClass {
  show = (params, key: string) => {
    return new Promise((resolve) => {
      if (!key) {
        return;
      }
      TRNotification.add({
        key: key,
        content: (
          <OpenModal
            {...params}
            onPress={(data: []) => {
              // this.dismiss(key);
              resolve(data);
            }}
          />
        ),
        dismiss: this.dismiss,
        duration: null,
      });
    });
  };

  dismiss = (key: string) => {
    TRNotification.remove(key);
  };
}

const drawer = new OpenModalClass();
export default drawer;
