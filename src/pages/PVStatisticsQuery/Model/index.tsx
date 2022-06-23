import TRNotification from '#/utils/notification';
import { Modal, Input, Button, Space, Table, message, Popconfirm, Form } from 'antd';
import { useState, useEffect, useImperativeHandle, forwardRef, useRef } from 'react';
import PropTypes from 'prop-types';
import { DeleteOutlined } from '#/utils/antdIcons';
import { getTemplate, deleteTemplate } from '@/services/pVStatisticsQuery';
import { useTRState } from '#/utils/trHooks';
import { HttpCode } from '#/utils/contacts';
import styles from '../../index.less';

const UseTemModalContent = forwardRef((props, ref) => {
  const [state, setState] = useTRState({
    loading: false,
    deleteLoading: false,
    dataList: [],
    errorMessage: '',
    selectedRowKeys: [],
  });

  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[], selectedRows: any[]) => {
      // console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
      setState({ selectedRowKeys });
    },
  };

  const onFetch = async () => {
    setState({ loading: true });
    const ret = await getTemplate();
    if (ret?.statusCode === HttpCode.SUCCESS) {
      setState({
        loading: false,
        dataList: ret.dataList,
        errorMessage: '',
      });
    } else {
      setState({
        loading: false,
        errorMessage: ret?.message ?? '获取数据失败',
      });
    }
  };

  const onDelete = async () => {
    setState({ deleteLoading: true });
    const close = message.loading('删除中...');
    const ret = await deleteTemplate({ selectedRowKeys: state.selectedRowKeys });
    setState({ deleteLoading: false });
    close();
    if (ret?.statusCode === HttpCode.SUCCESS) {
      message.success(ret.message || '删除成功');
      onFetch();
    } else {
      message.error(ret.message || '删除失败');
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      selectedRowKeys: state.selectedRowKeys,
    }),
    [state.selectedRowKeys],
  );

  useEffect(() => {
    onFetch();
  }, []);

  return (
    <Table
      loading={state.loading}
      scroll={{ y: 300 }}
      rowSelection={{
        type: 'radio',
        ...rowSelection,
      }}
      style={{ borderRadius: 5, overflow: 'hidden' }}
      pagination={false}
      className={styles.useTemplateTable}
      dataSource={state.dataList}
      columns={[
        {
          title: '名称',
          dataIndex: 'name',
          key: 'name',
        },
        {
          title: '汇总选项',
          dataIndex: 'age',
          key: 'age',
        },
        {
          title: '测点',
          dataIndex: 'address',
          key: 'address',
        },
        {
          title: '操作',
          key: 'action',
          width: 70,
          align: 'center',
          render: (_, record) => (
            <Space size="middle">
              <Popconfirm
                disabled={state.deleteLoading}
                title="确定删除?"
                onConfirm={onDelete}
                okButtonProps={{ loading: state.deleteLoading }}
                okText="确定"
                cancelText="取消"
              >
                <DeleteOutlined disabled={state.deleteLoading} />
              </Popconfirm>
            </Space>
          ),
        },
      ]}
    />
  );
});

const SaveTemModalContent = forwardRef((props, ref) => {
  const [value, setValue] = useState();
  const [form] = Form.useForm();
  const onChange = (e: any) => {
    setValue(e.target.value);
  };

  useImperativeHandle(
    ref,
    () => ({
      value,
      form,
    }),
    [value, form],
  );

  return (
    <div>
      {/* <p style={{ marginBottom: 10 }}>模板名称</p> */}
      <Form form={form}>
        <Form.Item
          labelCol={{ span: 24 }}
          label="模板名称"
          name={'templateName'}
          required
          rules={[{ required: true, message: '请填写模板名称' }]}
        >
          <Input onChange={onChange} value={value} placeholder="请输入不超过15个字符" />
        </Form.Item>
      </Form>
    </div>
  );
});

const AddComponent = ({ onPress, action, details, type, title, width }) => {
  const [visible, setVisible] = useState(false);
  const useTamplate = useRef<any>(null);
  const saveTemplate = useRef<any>(null);

  useEffect(() => {
    setVisible(true);
  }, []);

  const onCancel = () => {
    setVisible(false);
    onPress({ index: 0 });
  };

  const onOk = async () => {
    let data: any = {};
    if (type === 'useTemplate') {
      data = useTamplate.current?.selectedRowKeys;
      if (!data?.length) return message.warning('请选择模板');
      setVisible(false);
      onPress({ index: 1, data });
    }
    if (type === 'saveTemplate') {
      if (saveTemplate.current?.form) {
        try {
          const values = await saveTemplate.current?.form.validateFields();
          setVisible(false);
          onPress({ index: 1, data: values.templateName });
        } catch (error) {}
      }
    }
  };

  return (
    <Modal
      title={title}
      centered={true}
      maskClosable={false}
      visible={visible}
      onCancel={onCancel}
      onOk={onOk}
      footer={null}
      width={width || 600}
      className={styles.modal}
    >
      {type === 'useTemplate' && <UseTemModalContent ref={useTamplate} />}
      {type === 'saveTemplate' && <SaveTemModalContent ref={saveTemplate} />}
      <div className={styles.modalFooter}>
        <Button onClick={() => onCancel()}>取消</Button>
        <Button type="primary" onClick={onOk} style={{ marginLeft: 15 }}>
          确定
        </Button>
      </div>
    </Modal>
  );
};

class AddComponentModal {
  __key__ = '';
  show = ({
    title,
    type,
    width,
  }: {
    title: string | React.ReactNode;
    type: 'useTemplate' | 'saveTemplate';
    width?: number;
  }) => {
    return new window.Promise((resolve) => {
      if (this.__key__ !== '') {
        return;
      }
      this.__key__ = String(Date.now());
      TRNotification.add({
        key: this.__key__,
        content: (
          <AddComponent
            type={type}
            title={title}
            width={width}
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
