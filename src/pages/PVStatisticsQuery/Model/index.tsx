import TRNotification from '#/utils/notification';
import { Modal, Input, Button, Space, Table, message, Popconfirm } from 'antd';
import { useState, useEffect, useImperativeHandle, forwardRef, useRef } from 'react';
import PropTypes from 'prop-types';
import { DeleteOutlined } from '@ant-design/icons';
import {
  getTemplateTableData,
  saveTemplateTableData,
  deleteTemplateTableData,
} from '@/services/pVStatisticsQuery';
import { useTRState } from '#/utils/trHooks';
import { HttpCode } from '#/utils/contacts';
import styles from '../index.less';

const UseTmpModalContent = forwardRef((props, ref) => {
  const [state, setState] = useTRState({
    loading: false,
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
    const ret = await getTemplateTableData();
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
    const ret = await deleteTemplateTableData({ selectedRowKeys: state.selectedRowKeys });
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
              <Popconfirm title="确定删除?" onConfirm={onDelete} okText="确定" cancelText="取消">
                <DeleteOutlined />
              </Popconfirm>
            </Space>
          ),
        },
      ]}
    />
  );
});

function SaveTmpModalContent() {
  return (
    <div>
      <p style={{ marginBottom: 10 }}>模板名称</p>
      <Input placeholder="请输入不超过15个字符" />
    </div>
  );
}

const AddComponent = ({ onPress, action, details, type, title }) => {
  const [visible, setVisible] = useState(false);
  const tableTemplate = useRef<any>(null);

  useEffect(() => {
    setVisible(true);
  }, []);

  const onCancel = () => {
    setVisible(false);
    onPress({ index: 0 });
  };

  const onOk = () => {
    setVisible(false);
    onPress({ index: 1, data: tableTemplate.current?.selectedRowKeys });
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
      width={600}
    >
      {type === 'useTemplate' && <UseTmpModalContent ref={tableTemplate} />}
      {type === 'saveTemplate' && <SaveTmpModalContent />}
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
  }: {
    title: string | React.ReactNode;
    type: 'useTemplate' | 'saveTemplate';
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
