import TRNotification from '#/utils/notification';
import { Modal, Form, Input, Button, Select, ConfigProvider } from 'antd';
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { ACTION_TITLE, emptyJson } from './helper';
import { history } from 'umi';
import styles from './index.less';
import zhCN from 'antd/es/locale/zh_CN';
import { addOrUpdateDrawInfo } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts.js';
import message from '#/components/Message/index';
import pLoading from '#/components/PLoading';

const layout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

const AddComponent = ({ onPress, action, details, dataList, add = false }) => {
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
  }, []);

  const onCancel = () => {
    setVisible(false);
    onPress({ index: 0 });
  };

  const handleData = async () => {
    const { id } = details;
    const values = await form.validateFields();
    if (action === 'add') {
      const params = {
        add: true,
        deptNum: values.deptNum,
        description: values.description,
        jsonText: JSON.stringify(emptyJson({ deptName: values.deptName })),
      };
      pLoading.show('请求中...');
      const res = await addOrUpdateDrawInfo(params);
      pLoading.dismiss();
      if (res?.statusCode !== HttpCode.SUCCESS) {
        return message.error(res?.message ?? '新建失败');
      }
    }
    setVisible(false);
    onPress({ index: 0 });
    history.push(`/candy/draw`, {
      deptNum: values.deptNum,
      deptName: values.deptName,
      description: values.description,
      isLoading: 'edit',
      action: 'edit',
      id,
      add: false,
    });
  };

  const _onChange = (_value, options) => {
    form.setFieldsValue({ deptName: options?.label ?? '' });
  };

  return (
    <ConfigProvider locale={zhCN}>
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
            initialValue={details?.deptNum || undefined}
            rules={[{ required: true, message: '请选择场站' }]}
          >
            <Select
              size={'small'}
              showSearch={true}
              filterOption={(input, option) =>
                //@ts-ignore
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
              placeholder={'请选择场站'}
              disabled={action === 'edit'}
              onChange={_onChange}
            >
              {dataList.map((m) => {
                return (
                  <Select.Option key={m.deptNum} value={m.deptNum} label={m.deptName}>
                    {`${m.deptName}（${m.deptNum}）`}
                  </Select.Option>
                );
              })}
            </Select>
          </Form.Item>
          <Form.Item
            hidden
            noStyle
            label="场站名称"
            name="deptName"
            initialValue={details?.deptName ?? ''}
          >
            <Input />
          </Form.Item>
          <Form.Item label="描述" name="description" initialValue={details?.description || ''}>
            <Input.TextArea maxLength={100} />
          </Form.Item>
          <Form.Item label="接线图" name="description" initialValue={details?.description || ''}>
            <Button key="back" onClick={handleData} type="primary">
              {action === 'edit' ? '编辑制图' : '新增制图'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </ConfigProvider>
  );
};

class AddComponentModal {
  __key__ = '';
  show = ({ action, details, dataList, add }) => {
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
            dataList={dataList}
            add={add}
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
  add: PropTypes.bool,
};

const addComponent = new AddComponentModal();
export default addComponent;
