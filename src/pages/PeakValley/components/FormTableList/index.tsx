import React, { useEffect, useState } from 'react';
import { Select, DatePicker, InputNumber, Input, Form, TimePicker, message } from 'antd';
import { MinusCircleFilled } from '@ant-design/icons';
import MessageModal from '../MessageModal';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
// @ts-ignore
import { PlusCircleOutlined, MinusCircleOutlined, PlusOutlined } from '#/utils/antdIcons';
import type { FormListFieldData, FormListOperation } from 'antd/lib/form/FormList';
import type { RecordType } from '../TableList/helper';
import _ from 'lodash';
import styles from './index.less';
import type { Moment } from 'moment';
import moment from 'moment';
interface tableType {
  columns: RecordType['column'][];
  currentIntervalList: any[];
}
const FormTableList: React.FC<tableType> = ({ columns, currentIntervalList = [] }) => {
  const [form] = Form.useForm();
  useEffect(() => {
    const obj = {};
    currentIntervalList.forEach((a, index) => {
      const newlist = getMomentObj(a.intervalTimeChildBodyList);
      obj[`list${index}`] = newlist;
    });
    form.setFieldsValue(obj);
  }, [currentIntervalList]);

  const getMomentObj = (list: any[]) => {
    return list.map((item) => {
      if (item.peakValleyTime) {
        item.peakValleyTime = moment(item.peakValleyTime);
      }
      if (item.intervalTime) {
        item.intervalTime = moment(item.intervalTime);
      }
      return item;
    });
  };
  const addOne = (name: string) => {
    const allList = form.getFieldsValue();
    const list = form.getFieldValue(`${name}`) ?? [];
    delete allList[name];
    const newList = [
      ...list,
      {
        id: `${(Number(list[list.length - 1]?.id) || 0) + 1}`,
      },
    ];
    form.setFieldsValue({ ...allList, [name]: newList });
  };
  const delOneInterval = (name: string) => {
    const allList = form.getFieldsValue();
    delete allList[name];
    const _ok = () => {
      form.setFieldsValue(allList);
    };
    MessageModal.show(`当前${name}信息将被删除，是否继续？`, true, _ok);
  };
  const addOneOneInterval = () => {
    const allList = form.getFieldsValue();
    form.setFieldsValue({
      ...allList,
      [`list${allList.length + 1}`]: {
        id: `${(Number(allList[allList.length - 1]?.id) || 0) + 1}`,
      },
    });
  };
  const _renderComp = (column: RecordType['column']) => {
    const { type, otherAttribute = {}, options } = column;
    switch (type) {
      case 'select':
        return (
          <Select size="small" placeholder={`请选择`}>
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
        return <InputNumber size="small" placeholder={`请输入`} min={0} precision={3} />;
      case 'date':
        return (
          //@ts-ignore
          <DatePicker
            size="small"
            placeholder={`请选择`}
            format={'MM月DD日'}
            dropdownClassName={styles.date}
          />
        );
      case 'time':
        //@ts-ignore
        return <TimePicker size="small" placeholder={`请选择`} format={'HH:mm'} />;
      default:
        return <Input size={'small'} placeholder={`请输入`} {...otherAttribute} />;
    }
  };
  const onRenderComponent = (
    record: RecordType,
    allData: FormListFieldData[],
    opts: FormListOperation,
  ) => {
    const { column, rowIndex = 0 } = record;
    const field = allData[rowIndex];
    if (column.code === 'operationDel') {
      return (
        <MinusCircleOutlined
          className={styles.deleteBtn}
          onClick={() => {
            // if (form.getFieldValue(['list', rowIndex, 'id'])) {
            //   const rIds = [...removeIds, form.getFieldValue(['list', rowIndex, 'id'])];
            //   // @ts-ignore
            //   setRemoveIds(rIds);
            // }
            opts.remove(rowIndex);
          }}
        />
      );
    } else if (column.code === 'id') {
      return <div>{rowIndex + 1}</div>;
    }
    if (column.editing) {
      return (
        <div className={styles.table_input}>
          <Form.Item name={[field.name, column.code]} {...(column.otherAttribute || {})}>
            {_renderComp(column)}
          </Form.Item>
        </div>
      );
    }
  };
  return (
    <div className={styles.tableContainer}>
      <Form form={form} component={false}>
        {currentIntervalList.map((item, index) => {
          return (
            <div className={styles.formList} key={item.timeIntervalId}>
              <div className={styles.delIconBox} onClick={() => delOneInterval(`list${index}`)}>
                <MinusCircleFilled className={styles.delIcon} />
              </div>
              <div className={styles.title}>{item.timeIntervalName}</div>
              <div className={styles.listContainer}>
                <Form.List name={`list${index}`}>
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
                        <div className={styles.add} onClick={() => addOne(`list${index}`)}>
                          <PlusCircleOutlined />
                          <div style={{ marginLeft: '10px' }}>新建</div>
                        </div>
                      </React.Fragment>
                    );
                  }}
                </Form.List>
              </div>
            </div>
          );
        })}
        <div className={styles.addOneTime} onClick={addOneOneInterval}>
          <div className={styles.addOnIcon}>
            <PlusOutlined className={styles.plusIcon} />
          </div>
        </div>
      </Form>
    </div>
  );
};

export default FormTableList;
