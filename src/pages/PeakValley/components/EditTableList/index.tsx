import React, { useEffect, useState } from 'react';
import { Select, DatePicker, InputNumber, Input, Form, TimePicker, message } from 'antd';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
// @ts-ignore
import { PlusCircleOutlined, MinusCircleOutlined } from '#/utils/antdIcons';
import MessageModal from '../MessageModal';
import type { FormListFieldData, FormListOperation } from 'antd/lib/form/FormList';
import type { RecordType, tableType } from '../TableList/helper';
import _ from 'lodash';
import styles from './index.less';
import type { Moment } from 'moment';
import moment from 'moment';

const EditTableList: React.FC<tableType> = ({
  title,
  list,
  columns,
  rowKey,
  setData,
  isValidate = false,
  setValidate,
  currentIntervalList = [],
}) => {
  const [removeIds, setRemoveIds] = useState([]);
  const [dataList, setDataList] = useState(list);
  const [form] = Form.useForm();
  useEffect(() => {
    const newList = getMomentObj(list);
    form.setFieldsValue({ list: newList });
    setDataList(list);
  }, [list]);
  useEffect(() => {
    validata();
  }, [isValidate]);
  const validata = async () => {
    if (isValidate) {
      try {
        const res = await form.validateFields();
        if (res.list) {
          setValidate((validate) => [...validate, true]);
        } else {
          setValidate((validate) => [...validate, false]);
        }
      } catch (error) {
        setValidate((validate) => [...validate, false]);
      }
    }
  };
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

  const addOne = () => {
    const list = form.getFieldValue('list') ?? [];
    const newList = [
      ...list,
      {
        id: `${(Number(list[list.length - 1]?.id) || 0) + 1}`,
      },
    ];
    if (title === '时区表') {
      setData(newList);
    } else {
      const data =
        currentIntervalList.length > 0 &&
        currentIntervalList.map((item) => {
          if (item.timeIntervalId === rowKey) {
            item.intervalTimeChildBodyList = newList;
          }
          return item;
        });
      setData(_.cloneDeep(data));
    }
    setDataList(newList);
    form.setFieldsValue({
      list: newList,
    });
  };
  const dateOnchange = (date: Moment | null, dateString: string) => {
    console.log(dateString);

    vilidateTime(dateString, 'MM月DD日');
  };
  const timeOnChange = (date: Moment | null, dateString: string) => {
    vilidateTime(dateString, 'HH:mm');
  };
  const vilidateTime = (dateString: string, format: string) => {
    const list = form.getFieldValue('list') ?? [];
    for (let index = 0; index < list.length - 1; index++) {
      const element = list[index];
      if (moment(element.peakValleyTime || element.intervalTime).format(format) === dateString) {
        MessageModal.show('时间已重复,请重新选择');
      }
    }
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
        return (
          <DatePicker
            size="small"
            placeholder={`请选择${name}`}
            onChange={dateOnchange}
            format={'MM月DD日'}
            dropdownClassName={styles.date}
          />
        );
      case 'time':
        //@ts-ignore
        // format={'HH:mm'}
        return (
          <TimePicker
            size="small"
            placeholder={`请选择${name}`}
            format={'HH:mm'}
            onChange={timeOnChange}
          />
        );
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
    if (column.code === 'operationDel') {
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
            if (title === '时区表') {
              setData(_newDataList);
            } else {
              const data =
                currentIntervalList.length > 0 &&
                currentIntervalList.map((item) => {
                  if (item.timeIntervalId === rowKey) {
                    item.intervalTimeChildBodyList = _newDataList;
                  }
                  return item;
                });
              setData(_.cloneDeep(data));
            }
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
    } else if (column.editing && column.type === 'date') {
      return (
        <div className={styles.table_input}>
          <Form.Item
            name={[field.name, column.code]}
            {...(column.otherAttribute || {})}
            initialValue={moment('5月4日', 'MM月DD日')}
          >
            {_renderComp(column)}
          </Form.Item>
        </div>
      );
    } else {
      return <div>{rowData[column.code]}</div>;
    }
  };
  return (
    <div className={styles.tableListContainer}>
      <div className={styles.title}>{title}</div>
      <div className={styles.tableContainer}>
        <Form form={form} component={false}>
          <Form.List name={'list'}>
            {(fields: FormListFieldData[], opts: FormListOperation) => {
              return (
                <React.Fragment>
                  <AntdBaseTable
                    columns={columns}
                    rowKey={rowKey}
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

                  <div className={styles.add} onClick={addOne}>
                    <PlusCircleOutlined />
                    <div style={{ marginLeft: '10px' }}>新建</div>
                  </div>
                </React.Fragment>
              );
            }}
          </Form.List>
        </Form>
      </div>
    </div>
  );
};

export default EditTableList;
