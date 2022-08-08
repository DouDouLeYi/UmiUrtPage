import TRNotification from '#/utils/notification';
import { Modal, Form, Input, Button, message } from 'antd';
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { ACTION_TITLE } from './helper';
import { history } from 'umi';
import styles from './index.less';
import { HttpCode } from '#/utils/contacts';
import { queryDeptDataPower } from '@/services/user';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const AddComponent = ({ onPress, action, details }) => {
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(false);
  const [stationList, setStationList] = useState([]);

  useEffect(() => {
    setVisible(true);
    _findStationList();
  }, []);

  const _findStationList = async () => {
    // 查询场站list
    const mc = 'StationMonitor';
    const res = await queryDeptDataPower(mc);
    if (res && res.statusCode === HttpCode.SUCCESS) {
      setStationList(res?.commonDeptConfigBody || []);
    } else {
      message.error(res.message || '获取场站列表失败');
    }
  };

  const onCancel = () => {
    setVisible(false);
    onPress({ index: 0 });
  };

  const handleData = async () => {
    const { id } = details;
    const values = await form.validateFields();
    try {
      setVisible(false);
      onPress({ index: 0 });
      history.push(`/candy/draw`, {
        deptNum: values.deptNum,
        description: values.description,
        isLoading: action === 'edit',
        action,
        id,
      });
    } catch (error) {}
  };

  return (
    <Modal
      title={ACTION_TITLE[action]}
      centered={true}
      closable={false}
      okText="提交"
      cancelText="取消"
      maskClosable={false}
      visible={visible}
      onCancel={onCancel}
      wrapClassName={styles.bodyStyle}
      footer={[
        <Button key="back" onClick={onCancel}>
          取消
        </Button>,
      ]}
    >
      <Form form={form} {...layout}>
        <Form.Item
          label="场站编码"
          name="deptNum"
          initialValue={details?.deptNum || ''}
          rules={[{ required: true, message: '请输入场站编码' }]}
        >
          <Input disabled={action === 'edit'} />
        </Form.Item>
        <Form.Item label="描述" name="description" initialValue={details?.description || ''}>
          <Input.TextArea maxLength={100} />
        </Form.Item>
        <Form.Item label="接线图" name="description" initialValue={details?.description || ''}>
          <Button key="back" onClick={handleData} type="primary">
            {action === 'edit' ? '编辑接线图' : '新增接线图'}
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

class AddComponentModal {
  __key__ = '';
  show = ({ action, details }) => {
    return new window.Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      this.__key__ = String(Date.now());
      TRNotification.add({
        key: this.__key__,
        content: (
          <AddComponent
            action={action}
            details={details}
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
}
AddComponent.propTypes = {
  onPress: PropTypes.func,
  action: PropTypes.string,
  details: PropTypes.object,
};

const addComponent = new AddComponentModal();
export default addComponent;
