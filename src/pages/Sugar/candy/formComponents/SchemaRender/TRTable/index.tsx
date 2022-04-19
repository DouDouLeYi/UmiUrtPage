import React, { useState } from 'react';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
import { MinusCircleOutlined } from '#/utils/antdIcons';
import type { Iprops } from '../../helper';
import { Form, Input } from 'antd';
import styles from './index.less';

const TRTable = (props: Iprops) => {
  // @ts-ignore
  const { form, operation } = props;
  const onRenderComponent = (
    record: React.ComponentType<{
      row: Record<string, any>;
      rowIndex: number;
      colIndex: number;
      tdProps: unknown;
      column: Record<string, any>;
    }>,
    allData: [],
  ) => {
    // @ts-ignore
    const { row = {}, column = {}, rowIndex = 0, colIndex = 0 } = record;
    console.log(record);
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
            allData.splice(rowIndex, 1);
            form.setFieldsValue({ [props.id]: allData });
          }}
        />
      );
    }
    if (!isFistItem && column.type) {
      return (
        // @ts-ignore
        <Form.Item
          name={[field.name, column.code]}
          rules={[
            {
              required: true,
              message: `请输入${column.name}`,
            },
          ]}
        >
          <Input size={'small'} />
        </Form.Item>
      );
    }
    // @ts-ignore
    return (
      <Form.Item name={[field.name, column.code]}>
        <Input size={'small'} disabled />
      </Form.Item>
    );
  };
  return (
    <React.Fragment>
      <Form.List name={props.id}>
        {(fields) => {
          let columns = props.columns ?? [];
          if (props.formContext === 'edit' && columns.length > 0) {
            // @ts-ignore
            columns = [
              ...columns,
              { lock: true, width: 40, code: 'operationDel', align: 'center' },
            ];
          }
          return (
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
                  // @ts-ignore
                  return <td {...(record?.tdProps || {})}> {onRenderComponent(record, fields)}</td>;
                },
              }}
            />
          );
        }}
      </Form.List>
    </React.Fragment>
  );
};

export default TRTable;
