import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Form, Button, Input, Table, Select, message, Modal } from 'antd';
import { useDynamicList } from 'ahooks';
import { MinusCircleOutlined, PlusCircleOutlined } from '#/utils/antdIcons';
import { checkIsRepeat, filterEmptyFileds, guid, mapKeyValue, sameMockData } from './helper';
import _ from 'lodash';
import styles from './index.less';

const { Option } = Select;
const optionNumer = 10;

const DynamicListComp = (props, ref) => {
  const { originCount, tableColumn, checkObj } = props;
  const { remove, getKey, push, resetList, list } = useDynamicList<any>();
  const [form] = Form.useForm();
  //   const [result, setResult] = useState('');
  const [count, setCount] = useState(originCount);
  const { checkKey = '', checkMes = '' } = checkObj || {};

  useEffect(() => {
    const originList: any[] = [];
    for (let index = 0; index < Number(count); index++) {
      if (index === 0) {
        originList.push({ ids: guid() });
      } else {
        originList.push({ ids: guid(), ...sameMockData() });
      }
      resetList(originList);
    }
    return () => {
      resetList([]);
      clearTimeout();
    };
  }, []);

  useImperativeHandle(ref, () => {
    return {
      _handleSet,
    };
  });

  const columns: any[] = [
    {
      key: 'number',
      width: 10,
      dataIndex: 'number',
      title: '序号',
      align: 'center',
      render: (text, row, index) => {
        return (
          <span>
            {index + 1}
            {row.isNew && (
              <span style={{ color: 'red', fontWeight: 'bold', marginLeft: '10px' }}>=&gt;</span>
            )}
          </span>
        );
      },
    },
  ];
  tableColumn().forEach((item) => {
    columns.push({
      title: (
        <span>
          {item.tip ? (
            <span>
              <span style={{ color: 'red' }}>*</span>
              {item.title}
            </span>
          ) : (
            item.title
          )}
        </span>
      ),
      dataIndex: item.dataIndex,
      width: item.width,
      className: item.className,
      render: (text, record, index) => {
        return (
          <div>
            <Form.Item name={['params', getKey(index), item.dataIndex]} initialValue={text}>
              <Input disabled={item.disabled || false} />
            </Form.Item>
            <Form.Item
              name={['params', getKey(index), 'ids']}
              initialValue={record.ids || ''}
              hidden={true}
            >
              <Input hidden />
            </Form.Item>
          </div>
        );
      },
    });
  });
  columns.push({
    key: 'opration',
    dataIndex: 'opration',
    width: 10,
    align: 'center',
    fixed: 'right',
    render: (text, row, index) => (
      <div style={{ display: index === 0 ? 'none' : '' }}>
        <MinusCircleOutlined
          onClick={() => _handleRemove(row, index)}
          style={{ color: '#ACB1C1', fontSize: '17px' }}
        />
      </div>
    ),
  });

  function _handleAdd() {
    for (let index = 0; index < Number(count); index++) {
      if (index === 0) {
        push({
          ids: guid(),
          ...sameMockData(),
          isNew: true,
        });
      } else {
        push({
          ids: guid(),
          ...sameMockData(),
        });
      }
    }
    // resetList(cloneData)
  }

  function _handleRemove(row, index) {
    remove(index);
  }

  const _findObjVlueInlist = (dataList, rowIndex, b) => {
    // 寻找已有数组下标
    let obj = {};
    if (rowIndex !== 0) {
      // 数组截取 并反转
      const takeSourceList: any[] = _.reverse(_.take(dataList, rowIndex));
      // 找到第一个不是 same 或 同上 的数据行
      for (const a of takeSourceList) {
        if (!_.isEqual(a[b.prop], b.value)) {
          obj = a;
          break;
        }
      }
    }
    return obj[b.prop];
  };

  async function _handleSet() {
    const val = await form.validateFields();
    const newFormData: any = [];
    if (val.params) {
      val.params.forEach((item) => {
        if (item) {
          newFormData.push(filterEmptyFileds(item));
        }
      });
    }
    if (newFormData.length === 0) {
      message.info('暂无数据提交');
      return;
    }
    const errorList: string[] = [];
    if (newFormData && newFormData.length > 0) {
      for (let a = 0; a < newFormData.length; a++) {
        const obj = newFormData[a];
        for (let b = 0; b < tableColumn().length; b++) {
          const bObj = tableColumn()[b];
          if (
            (!obj[bObj.dataIndex] ||
              (Array.isArray(obj[bObj.dataIndex]) && obj[bObj.dataIndex].length === 0)) &&
            bObj.tip
          ) {
            errorList.push(`行${a + 1}必填项未填写`);
            break;
          }
        }
      }
      if (errorList.length) {
        Modal.error({
          title: '错误提示',
          content: (
            <div>
              {errorList.map((er, i) => (
                <span key={i}>
                  {er}
                  <br />
                </span>
              ))}
            </div>
          ),
        });
        return { status: 'error' };
      }
      // 判断数组元素是否重复
      if (checkKey && checkIsRepeat(newFormData, checkKey)) {
        message.error({
          content: checkMes,
          style: {
            marginTop: '38vh',
          },
        });
        return;
      }

      // 处理 同上 或 same 值 为真实值
      const cloneData = _.cloneDeepWith(newFormData);
      newFormData.forEach((a, aindex) => {
        mapKeyValue().forEach((b) => {
          if (aindex !== 0) {
            if (!_.isNil(a[b.prop]) && _.isEqual(a[b.prop], b.value)) {
              a[b.prop] = _findObjVlueInlist(cloneData, aindex, b);
            }
          }
        });
      });
      //   setResult(JSON.stringify(newFormData, null, 2));
      //   return
      return { status: 'success', dataList: newFormData };
    }
  }

  function _getOptions() {
    const optionList: React.ReactNode[] = [];
    for (let index = 0; index < optionNumer; index++) {
      optionList.push(
        <Option value={Number(index + 1)} key={Number(index + 1)}>
          {Number(index + 1)}
        </Option>,
      );
    }
    return optionList;
  }

  const _tableFooter = () => {
    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
        <div className={styles.leftbutton}>
          <Button type="dashed" onClick={_handleAdd}>
            <PlusCircleOutlined style={{ color: '#1E7CE8', fontSize: '17px' }} /> 继续增加
          </Button>
          <Select value={count} style={{ width: '60px' }} onChange={(value) => setCount(value)}>
            {_getOptions()}
          </Select>
          <strong style={{ marginLeft: '5px' }}>条</strong>
        </div>
        <strong style={{ marginRight: '10px' }}>
          总共<span style={{ color: 'red', fontSize: '18px' }}>{list.length}</span> 条{' '}
        </strong>
      </div>
    );
  };

  return (
    <div className={styles.drawercontent}>
      <Form form={form}>
        <Table
          columns={columns}
          dataSource={[...list]}
          rowKey="ids"
          pagination={false}
          data-batch-table
        />
      </Form>
      {_tableFooter()}
      {/* <div style={{ whiteSpace: 'pre' }}>{result && `content: ${result}`}</div> */}
    </div>
  );
};

export default forwardRef(DynamicListComp);
