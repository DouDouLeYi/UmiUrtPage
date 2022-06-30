import TRNotification from '#/utils/notification';
// import defaultCloseIcon from '@/assets/img/control/close.png';
import saveTemplateModalTitleIcon from '@/assets/img/pVStatisticsQuery/saveTemplateModalTitleIcon.png';
import assetHeader from '@/assets/img/crystalBall/assetHeader.png';
import { useTRState, useStaticState } from '#/utils/trHooks';
import { Modal, Input, Space, Table, message, Popconfirm, Form, ConfigProvider } from 'antd';
import React, { useState, useEffect, useImperativeHandle, forwardRef, useRef } from 'react';
import { DeleteOutlined } from '#/utils/antdIcons';
import { getTemplate, deleteTemplate } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import zhCN from 'antd/es/locale/zh_CN';
import VirtualTable from './VirtualTable';
import styles from './index.less';

const UseTemModalContent = forwardRef((props, ref) => {
  const [state, setState] = useTRState({
    loading: false,
    deleteLoading: false,
    dataList: [],
    errorMessage: '',
    selectedRowKeys: [],
  });

  const rowSelection = {
    onChange: (selectedRowKeys, selectedRows) => {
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
    <VirtualTable
      loading={state.loading}
      // scroll={{ y: 300 }}
      scroll={{
        y: 300,
        x: 600,
      }}
      rowSelection={{
        type: 'radio',
        ...rowSelection,
      }}
      style={{ borderRadius: 5, overflow: 'hidden', paddingBottom: 24 }}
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
  const onChange = (e) => {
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

function TemplateComponent({ type, onClose }) {
  const staticState = useStaticState({
    SAVE: {
      title: '保存模板',
      icon: saveTemplateModalTitleIcon,
      width: 360,
    },
    USE: {
      title: '使用模板',
      icon: assetHeader,
      width: 600,
    },
  });
  const [state, setState] = useTRState({
    visible: false,
  });
  const useTamplate = useRef(null);
  const saveTemplate = useRef(null);

  const currentItem = staticState[type] ?? {};
  const handleSubmit = async () => {
    // if (type === 'SAVE') {
    //   let res = await form.validateFields();
    // }

    let data = {};
    if (type === 'USE') {
      data = useTamplate.current?.selectedRowKeys;
      if (!data?.length) return message.warning('请选择模板');
      setState({
        visible: false,
      });
      onClose({ index: 1, data });
    }
    if (type === 'SAVE') {
      if (saveTemplate.current?.form) {
        try {
          const values = await saveTemplate.current?.form.validateFields();
          setState({
            visible: false,
          });
          onClose({ index: 1, data: values.templateName });
        } catch (error) {}
      }
    }
  };
  const handleCancel = () => {
    setState({ visible: false });
    onClose();
  };

  useEffect(() => {
    setState({ visible: true });
  }, []);

  return (
    <ConfigProvider locale={zhCN}>
      <Modal
        wrapClassName={styles.wrapper}
        title={
          <div className={styles.icon_title}>
            <img src={currentItem.icon} />
            <span>{currentItem.title}</span>
          </div>
        }
        visible={state.visible}
        width={currentItem.width}
        onCancel={handleCancel}
        onOk={handleSubmit}
        maskClosable={false}
        // closeIcon={<img className={styles.close_icon} src={defaultCloseIcon} />}
        centered
      >
        {type === 'USE' && <UseTemModalContent ref={useTamplate} />}
        {type === 'SAVE' && <SaveTemModalContent ref={saveTemplate} />}
      </Modal>
    </ConfigProvider>
  );
}

class Index {
  __key__ = '';
  show = (params) => {
    if (this.__key__ !== '') {
      return;
    }
    this.__key__ = String(Date.now());
    return new window.Promise((resolve) => {
      TRNotification.add({
        key: this.__key__,
        content: (
          <TemplateComponent
            {...params}
            onClose={(obj) => {
              this.dismiss();
              resolve(obj ?? { index: 0 });
            }}
          />
        ),
        dismiss: this.dismiss,
      });
    });
  };
  dismiss = () => {
    TRNotification.remove(this.__key__);
    this.__key__ = '';
  };
}

const templateAlert = new Index();
export default templateAlert;
