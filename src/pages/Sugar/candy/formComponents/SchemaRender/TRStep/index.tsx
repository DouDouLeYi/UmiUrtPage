import React, { useState } from 'react';
import { Col, DatePicker, Form, Input, InputNumber, Row, Select, Space } from 'antd';
import styles from './index.less';
import BaseComponent from '../BaseComponent';
import { MinusCircleOutlined, PlusCircleOutlined } from '#/utils/antdIcons';
import type { FormListFieldData } from 'antd/lib/form/FormList';
/* {
          type: 'trstep',
          id: 'stepId',
          label: 'table数据:',
          span: 24,
          rowConfig: [
            {
              label: '左侧文本',
              id: 'leftText',
              type: 'input',
              span: 11,
              key: 'leftText',
              placeholder: '请输入左侧文本',
            },
            {
              label: '左侧文本',
              id: 'rightText',
              type: 'input',
              span: 11,
              key: 'rightText',
              placeholder: '请输入右侧文本',
            },
          ],
        }, */
const { Option } = Select;

const TRStep = (props) => {
  const { id, rowConfig, label = '表格:', form, optionNumer = 10 } = props;

  const [count, setCount] = useState(1);

  const addItem = () => {
    const arr = form?.getFieldsValue()[id] || [];
    const newItem: object[] = [];
    for (let index = 0; index < count; index++) {
      newItem.push({});
    }
    const resultData = [...arr, ...newItem];
    form.setFieldsValue({ [id]: resultData });
  };

  const deleteItem = (remove: Function, field: FormListFieldData) => {
    remove(field?.name);
  };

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

  return (
    <div
      className={styles.stepBox}
      style={{
        padding: `0 10px`,
      }}
    >
      <p
        style={{
          color: '#888e95',
          fontSize: '12px',
        }}
      >
        {label}
      </p>
      <Row className={styles.title}>
        {rowConfig.map((item, ind) => {
          const { required = true, titleHidden } = item;
          if (titleHidden) {
            return '';
          }
          return (
            <Col span={item.span || 12} key={ind}>
              <span style={{ color: '#F43C24' }}>{required && '* '}</span>
              {item.label}
            </Col>
          );
        })}
      </Row>
      <Form.List name={id} initialValue={[{}]}>
        {(fields, { add, remove }) => (
          <>
            {fields.map((field: FormListFieldData, ind: number) => {
              //   const currentData = (formData[id] && formData[id][ind]) || {};
              return (
                <Space
                  key={field.key}
                  style={{
                    display: 'flex',
                    marginBottom: 8,
                    flex: 1,
                  }}
                  align="baseline"
                >
                  <Row key={ind} className={styles.contentRow}>
                    {rowConfig.map((config) => {
                      const {
                        required = true,
                        span,
                        key,
                        label,
                        type,
                        requiredMessage,
                        placeholder = '',
                        disabled = false, // 是否禁用
                      } = config;
                      const obj = {};
                      const inputConfig = {};
                      let str: React.ReactNode = '';
                      if (required) {
                        obj.rules = [
                          { required: true, message: requiredMessage || '请输入' + label },
                        ];
                      }
                      if (type === 'label') {
                      } else if (type === 'date') {
                        str = (
                          <DatePicker
                            style={{ width: '100%' }}
                            format={'YYYY-MM-DD'}
                            getPopupContainer={(triggerNode) => triggerNode.parentNode}
                            // onChange={(date) => this.inputBlur(moment(date).valueOf(), ind, key)}
                            disabled={disabled}
                          />
                        );
                      } else if (type === 'select') {
                        // str = this.getSelectComp(config, ind, key);
                      } else if (type === 'inputNumber') {
                        // 格式化参数 其他InputNumber参数 待拓展
                        const { formatter } = config;
                        const inputNumberConf = {};
                        if (formatter) {
                          if (formatter === 'percent') {
                            // 显示百分比
                            inputNumberConf.formatter = (value) => `${value}%`;
                          }
                        }
                        str = (
                          <InputNumber
                            {...inputNumberConf}
                            placeholder={placeholder}
                            disabled={disabled}
                            style={{ width: '100%' }}
                          />
                        );
                      } else {
                        str = (
                          <Input
                            allowClear={true}
                            {...inputConfig}
                            placeholder={placeholder}
                            // onBlur={(e) => this.inputBlur(e.target.value, ind, key)}
                            disabled={disabled}
                          />
                        );
                      }
                      return (
                        <Col key={key} span={span || 12} className={styles.item}>
                          <Form.Item
                            {...field}
                            name={[field.name, key]}
                            fieldKey={[field?.fieldKey, key]}
                            {...obj}
                          >
                            {str}
                          </Form.Item>
                        </Col>
                      );
                    })}
                    <Col span={1} className={styles.delete}>
                      <MinusCircleOutlined
                        className={styles.deleteBtn}
                        onClick={() => deleteItem(remove, field)}
                      />
                    </Col>
                  </Row>
                </Space>
              );
            })}
            <Form.Item style={{ marginTop: 24 }}>
              <Select value={count} style={{ width: '60px' }} onChange={(value) => setCount(value)}>
                {_getOptions()}
              </Select>
              <span className={styles.addButton} onClick={addItem}>
                <PlusCircleOutlined className={styles.addIcon} />
                继续添加
              </span>
            </Form.Item>
          </>
        )}
      </Form.List>
    </div>
  );
};

export default TRStep;
