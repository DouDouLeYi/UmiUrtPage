// @ts-nocheck
import React, { useContext, useState, useRef } from 'react';
import { Table, Input, Popconfirm, Form, Select } from 'antd';
import { VList } from './VList';
import { PlusCircleOutlined, MinusCircleOutlined } from '#/utils/antdIcons';
import styles from './index.less';
import { s8 } from '@topology/core';
import BaseComponent from '../BaseComponent';
import TRColor from '../TRColor';

const EditableContext = React.createContext(null);

/** 
 * VList({
		height: number | string,  // (必填) 对应scrollY.
		onReachEnd: () => void, // (可选) 滚动条滚到底部触发api. 
		onScroll: () => void, // (可选) 滚动时触发的api.
		vid: string, // (可选, 如果同一页面存在多个虚拟表格时必填.) 唯一标识. 
		resetTopWhenDataChange: boolean, // 默认为true. 是否数据变更后重置滚动条
	})
 */
const VComponents = VList({ height: 300, resetTopWhenDataChange: false });
const { Option } = Select;
const originData = [{ key: s8() }];

const EditableRow = ({ index, ...props }) => {
  const [form] = Form.useForm();

  const TrComponent = VComponents.body.row;

  return (
    <Form form={form} component={false}>
      <EditableContext.Provider value={form}>
        <TrComponent {...props} />
      </EditableContext.Provider>
    </Form>
  );
};

const EditableCell = ({
  title,
  editable,
  children,
  dataIndex,
  record,
  type,
  handleSave,
  ...restProps
}) => {
  const [editing] = useState(editable);
  const inputRef = useRef(null);
  const form = useContext(EditableContext);

  const save = async () => {
    try {
      const values = await form.validateFields();
      handleSave({ ...record, ...values });
    } catch (errInfo) {
      console.log('Save failed:', errInfo);
    }
  };

  let childNode = children;

  const CellComponent = VComponents.body.cell;

  const _renderComp = () => {
    switch (type) {
      case 'colorpicker':
        return (
          <div className={styles.colorpicker}>
            <TRColor onChange={save} />
          </div>
        );
      default:
        return <Input ref={inputRef} onPressEnter={save} onBlur={save} />;
    }
  };

  if (editable) {
    childNode = editing ? (
      <Form.Item
        style={{
          margin: 0,
        }}
        name={dataIndex}
        // rules={[
        //   {
        //     required: true,
        //     message: `${title} is required.`,
        //   },
        // ]}
        initialValue={record[dataIndex]}
      >
        {_renderComp()}
      </Form.Item>
    ) : (
      <div
        className="editable-cell-value-wrap"
        style={{
          paddingRight: 24,
        }}
      >
        {children}
      </div>
    );
  }

  return <CellComponent {...restProps}>{childNode}</CellComponent>;
};
/**
 * @description 序列table
 * @class TRtable
 * @param column 列  根据antd 配置
 * @param id 数据源 [id] 绑定至form 表单
 * @param dataSource 数据源
 * @extends {React.Component}
 */
class TRtable extends React.Component {
  constructor(props) {
    super(props);
    this.columns = [
      ...props.column,
      {
        title: '操作',
        width: 100,
        dataIndex: 'operation',
        align: 'center',
        render: (_, record) =>
          this.state.dataSource.length >= 1 ? (
            <Popconfirm title="确定删除?" onConfirm={() => this.handleDelete(record.key)}>
              <MinusCircleOutlined className={styles.deleteBtn} />
            </Popconfirm>
          ) : null,
      },
    ];
    this.state = {
      dataSource: props.form.getFieldsValue()[props.id] || originData,
      count: 1,
    };
  }

  handleDelete = (key) => {
    const dataSource = [...this.state.dataSource];
    this.setState(
      {
        dataSource: dataSource.filter((item) => item.key !== key),
      },
      () => {
        this.setTableFormValue(dataSource.filter((item) => item.key !== key));
      },
    );
  };
  handleAdd = () => {
    const { dataSource, count } = this.state;
    const newData = [];
    for (let index = 0; index < count; index++) {
      newData.push({
        key: s8(),
      });
    }
    this.setState(
      {
        dataSource: [...newData, ...dataSource],
      },
      () => {
        this.setTableFormValue([...newData, ...dataSource]);
      },
    );
  };
  handleSave = (row) => {
    const newData = [...this.state.dataSource];
    const index = newData.findIndex((item) => row.key === item.key);
    const item = newData[index];
    newData.splice(index, 1, { ...item, ...row });
    this.setState(
      {
        dataSource: newData,
      },
      () => {
        this.setTableFormValue(newData);
      },
    );
  };

  getTableData = () => {
    const { id } = this.props;
    return {
      [id]: this.state.dataSource,
    };
  };

  setTableFormValue = (newData) => {
    const { form, id } = this.props;
    form.setFieldsValue({ [id]: newData });
  };

  render() {
    const { dataSource, count } = this.state;

    const components = {
      ...VComponents,
      body: {
        ...VComponents.body,
        cell: EditableCell,
        row: EditableRow,
      },
    };
    const columns = this.columns.map((col) => {
      if (!col.editable) {
        return col;
      }

      return {
        ...col,
        onCell: (record) => ({
          record,
          editable: col.editable,
          dataIndex: col.dataIndex,
          title: col.title,
          type: col.type,
          handleSave: this.handleSave,
        }),
      };
    });

    const _getOptions = () => {
      const optionList: React.ReactNode[] = [];
      for (let index = 0; index < 10; index++) {
        optionList.push(
          <Option value={Number(index + 1)} key={Number(index + 1)}>
            {Number(index + 1)}
          </Option>,
        );
      }
      return optionList;
    };

    return (
      <BaseComponent {...this.props}>
        <div className={styles.tablewrap}>
          <Table
            components={components}
            rowClassName={() => 'editable-row'}
            bordered
            dataSource={dataSource}
            columns={columns}
            scroll={{ y: 300 }}
            pagination={false}
          />
          <section
            style={{
              marginTop: '10px',
            }}
          >
            <Select
              value={count}
              style={{ width: '60px' }}
              onChange={(value) => this.setState({ count: value })}
            >
              {_getOptions()}
            </Select>
            <span onClick={this.handleAdd} className={styles.addButton}>
              <PlusCircleOutlined className={styles.addIcon} />
              继续添加
            </span>
          </section>
        </div>
      </BaseComponent>
    );
  }
}

export default TRtable;
