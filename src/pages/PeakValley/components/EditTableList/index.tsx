import React, { useEffect, useState } from 'react';
import { Select, DatePicker, InputNumber, Input, Form, TimePicker, message } from 'antd';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
// @ts-ignore
import { PlusCircleOutlined, MinusCircleOutlined } from '#/utils/antdIcons';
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
  isValidate = 0,
  dataRef,
  setData,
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
    if (isValidate > 0) {
      const res = await form.validateFields();
      if (res.list) {
        if (title === '时区表') {
          dataRef.current = res.list;
          setData(res.list);
        } else {
          const newList =
            currentIntervalList.length > 0 &&
            currentIntervalList.map((item) => {
              if (item.timeIntervalId === rowKey) {
                item.intervalTimeChildBodyList = res.list;
              }
              return item;
            });
          setData(_.cloneDeep(newList));
          dataRef.current = _.cloneDeep(newList);
        }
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
    setDataList(newList);
    form.setFieldsValue({
      list: newList,
    });
  };

  const disabledDate = (current: Moment) => {
    const list = form.getFieldValue('list') ?? [];
    const newlist = list.filter(
      (item) =>
        item &&
        item.peakValleyTime &&
        current.format('MM月DD日') === item.peakValleyTime.format('MM月DD日'),
    );
    return newlist.length > 0 ? true : false;
  };

  const disabledMinutes = (selectedHour: number) => {
    const newlist: { hours: number; mm: number }[] = [];
    list.forEach((item) => {
      if (item.intervalTime && item.intervalTime !== '') {
        const hoursAndmm = item.intervalTime.format('HH:mm').split(':');
        newlist.push({
          hours: Number(hoursAndmm[0]),
          mm: Number(hoursAndmm[1]),
        });
      }
    });
    const disableMinuteslist: number[] = [];
    newlist.forEach((item) => {
      if (item.hours === selectedHour) {
        disableMinuteslist.push(item.mm);
      }
    });
    return disableMinuteslist;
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
          <DatePicker
            size="small"
            placeholder={`请选择`}
            disabledDate={disabledDate}
            format={'MM月DD日'}
            dropdownClassName={styles.date}
          />
        );
      case 'time':
        //@ts-ignore
        return (
          <TimePicker
            size="small"
            disabledMinutes={disabledMinutes}
            placeholder={`请选择`}
            format={'HH:mm'}
          />
        );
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
