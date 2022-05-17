import React, { useEffect, useState } from 'react';
import { Select, DatePicker, InputNumber, Input, Form, TimePicker } from 'antd';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
// @ts-ignore
import { PlusCircleOutlined, MinusCircleOutlined } from '#/utils/antdIcons';
import type { FormListFieldData, FormListOperation } from 'antd/lib/form/FormList';
import type { RecordType, tableType } from './helper';
import styles from './index.less';
import moment from 'moment';

const TableList: React.FC<tableType> = ({ title, list, columns, mode = 'view' }) => {
  const [removeIds, setRemoveIds] = useState([]);
  const [dataList, setDataList] = useState(list);
  const [form] = Form.useForm();
  useEffect(() => {
    form.setFieldsValue({ list });
    setDataList(list);
  }, [list]);
  const addOne = () => {
    const list = form.getFieldValue('list') ?? [];
    const newList = [
      ...list,
      {
        id: `${(Number(list[list.length - 1]?.id) || 0) + 1}`,
      },
    ];
    setDataList(newList);
    form.setFieldsValue({
      list: newList,
    });
  };
  const _renderComp = (column: RecordType['column']) => {
    const { type, otherAttribute = {}, name = '', options } = column;
    switch (type) {
      case 'select':
        return (
          <Select size="small" placeholder={`请选择${name}`}>
            {options &&
              options.map((n) => {
                return (
                  <Select.Option size="small" key={n.value} value={n.value}>
                    {n.title}
                  </Select.Option>
                );
              })}
          </Select>
        );
      case 'number':
        return <InputNumber size="small" placeholder={`${name}`} min={0} precision={3} />;
      case 'date':
        //@ts-ignore
        return <DatePicker size="small" placeholder={`请选择${name}`} format={'MM月DD日'} />;
      case 'time':
        //@ts-ignore
        return <TimePicker size="small" placeholder={`请选择${name}`} format={'HH:mm'} />;
      default:
        return <Input size={'small'} placeholder={`请输入${name}`} {...otherAttribute} />;
    }
  };
  const onRenderComponent = (
    record: RecordType,
    allData: FormListFieldData[],
    opts: FormListOperation,
  ) => {
    const { column, rowIndex = 0 } = record;
    const field = allData[rowIndex];
    const rowData = dataList[rowIndex];
    if (column.code === 'operationDel' && mode === 'edit') {
      return (
        <MinusCircleOutlined
          className={styles.deleteBtn}
          onClick={() => {
            if (form.getFieldValue(['list', rowIndex, 'id'])) {
              const rIds = [...removeIds, form.getFieldValue(['list', rowIndex, 'id'])];
              // @ts-ignore
              setRemoveIds(rIds);
            }
            const _newDataList = dataList.filter((item, index) => index !== rowIndex);
            setDataList(_newDataList);
            opts.remove(rowIndex);
          }}
        />
      );
    }
    if (column.editing) {
      return (
        <div className={styles.table_input}>
          <Form.Item name={[field.name, column.code]} {...(column.otherAttribute || {})}>
            {_renderComp(column)}
          </Form.Item>
        </div>
      );
    } else {
      return <div>{rowData[column.code]}</div>;
    }
  };
  const renderViewTableTd = (record: RecordType) => {
    const { column, rowIndex = 0 } = record;
    const rowData = dataList[rowIndex];
    if (column.type === 'date') {
      return <div>{moment(rowData[column.code]).format('MM月DD日')}</div>;
    } else if (column.type === 'time') {
      return <div>{moment(rowData[column.code]).format('HH:mm')}</div>;
    } else {
      return <div>{rowData[column.code]}</div>;
    }
  };
  return (
    <div className={styles.tableListContainer}>
      <div className={styles.title}>{title}</div>
      {mode === 'edit' ? (
        <div className={styles.tableContainer}>
          <Form form={form} component={false}>
            <Form.List name={'list'}>
              {(fields: FormListFieldData[], opts: FormListOperation) => {
                return (
                  <React.Fragment>
                    <AntdBaseTable
                      columns={columns}
                      className={`${styles.edit_table_list} dark`}
                      dataSource={fields ?? []}
                      pagination={false}
                      useVirtual={true}
                      style={{ overflow: 'auto' }}
                      components={{
                        Cell: (record: any) => {
                          return (
                            <td {...(record?.tdProps || {})}>
                              {onRenderComponent(record, fields, opts)}
                            </td>
                          );
                        },
                      }}
                    />
                    {mode === 'edit' ? (
                      <div className={styles.add} onClick={addOne}>
                        <PlusCircleOutlined />
                        <div style={{ marginLeft: '10px' }}>新建</div>
                      </div>
                    ) : null}
                  </React.Fragment>
                );
              }}
            </Form.List>
          </Form>
        </div>
      ) : (
        <div className={styles.viewTable}>
          <AntdBaseTable
            columns={columns}
            className={`${styles.table_list} dark`}
            dataSource={list ?? []}
            pagination={false}
            useVirtual={true}
            components={{
              Cell: (record: any) => {
                return <td {...(record?.tdProps || {})}>{renderViewTableTd(record)}</td>;
              },
            }}
            style={{ overflow: 'auto' }}
          />
        </div>
      )}
    </div>
  );
};

export default TableList;
