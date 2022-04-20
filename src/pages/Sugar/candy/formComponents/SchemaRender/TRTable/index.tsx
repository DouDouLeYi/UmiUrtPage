import React, { useState } from 'react';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
import { MinusCircleOutlined, PlusCircleOutlined } from '#/utils/antdIcons';
import type { Iprops } from '../../helper';
import { Form, Input, Select } from 'antd';
import { s8 } from '@topology/core';
import _ from 'lodash';
import styles from './index.less';
import TRColor from '../TRColor';

interface PropsType extends Iprops {
  hideAction?: boolean; //是否隐藏操作，默认显示
}

const { Option } = Select;
const TRTable = (props: PropsType) => {
  // @ts-ignore
  const { form, operation, label = '表格数据', hideAction = false } = props;
  const [count, setCount] = useState(1);

  const _renderComp = (nodeType: string, attributes = {}) => {
    switch (nodeType) {
      case 'colorpicker':
        return <TRColor />;

      default:
        return <Input size={'small'} {...attributes} />;
    }
  };
  const onRenderComponent = (
    record: React.ComponentType<{
      row: Record<string, any>;
      rowIndex: number;
      colIndex: number;
      tdProps: unknown;
      column: Record<string, any>;
    }>,
    allData: [],
    opts,
  ) => {
    // @ts-ignore
    const { column = {}, rowIndex = 0 } = record;
    let isFistItem = false;
    const field = allData[rowIndex];
    if (operation === 'partition') {
      if (rowIndex === 0 && (form?.getFieldValue('isOverall') ?? false) === true) {
        isFistItem = true;
      }
    }
    if (column.code === 'operationDel') {
      if (isFistItem) return null;
      return (
        <MinusCircleOutlined
          className={styles.deleteBtn}
          onClick={() => {
            opts.remove(rowIndex);
          }}
        />
      );
    }
    if (!isFistItem && column.type) {
      return (
        <Form.Item
          // @ts-ignore
          name={[field.name, column.code]}
          {...(column.otherAttribute || {})}
        >
          {_renderComp(column.type, column.otherAttribute || {})}
        </Form.Item>
      );
    }
    return (
      // @ts-ignore
      <div className={styles.read_label}>
        <Form.Item shouldUpdate>
          {({ getFieldValue }) => {
            return <div>{getFieldValue([props.id, rowIndex, column.code]) ?? '-'}</div>;
          }}
        </Form.Item>
      </div>
    );
  };

  const addItem = () => {
    const arr = form?.getFieldsValue()[props.id] || [];
    let newItem: object[] = [];
    if (operation === 'partition') {
      newItem = _.map(Array(count), () => {
        return { value: s8() };
      });
    } else {
      newItem = _.fill(Array(count), {});
    }
    const resultData = [...arr, ...newItem];
    form.setFieldsValue({ [props.id]: resultData });
  };

  function _getOptions() {
    const optionList: React.ReactNode[] = [];
    for (let index = 0; index < 10; index++) {
      optionList.push(
        <Option value={Number(index + 1)} key={Number(index + 1)}>
          {Number(index + 1)}
        </Option>,
      );
    }
    return optionList;
  }

  return (
    <React.Fragment>
      <p
        style={{
          color: '#888e95',
          fontSize: '12px',
        }}
      >
        {label}
      </p>
      <Form.List name={props.id}>
        {(fields, opts) => {
          let columns = props.columns ?? [];
          if (props.formContext === 'edit' && columns.length > 0) {
            // @ts-ignore
            columns = [
              ...columns,
              { lock: true, width: 40, code: 'operationDel', align: 'center' },
            ];
          }
          return (
            <section>
              <AntdBaseTable
                className={styles.table_list}
                columns={columns}
                dataSource={fields ?? []}
                defaultColumnWidth={200}
                pagination={false}
                useVirtual={true}
                style={{ height: 200, overflow: 'auto' }}
                components={{
                  Cell: (
                    record: React.ComponentType<{
                      row: Record<string, any>;
                      rowIndex: number;
                      colIndex: number;
                      tdProps: unknown;
                      column: Record<string, any>;
                    }>,
                  ) => {
                    return (
                      // @ts-ignore
                      <td {...(record?.tdProps || {})}>
                        {' '}
                        {onRenderComponent(record, fields, opts)}
                      </td>
                    );
                  },
                }}
              />
              {!hideAction && (
                <section style={{ marginTop: 24 }}>
                  <Select
                    value={count}
                    style={{ width: '60px' }}
                    onChange={(value) => setCount(value)}
                    size="small"
                  >
                    {_getOptions()}
                  </Select>
                  <span className={styles.addButton} onClick={addItem}>
                    <PlusCircleOutlined className={styles.addIcon} />
                    继续添加
                  </span>
                </section>
              )}
            </section>
          );
        }}
      </Form.List>
    </React.Fragment>
  );
};

export default TRTable;
