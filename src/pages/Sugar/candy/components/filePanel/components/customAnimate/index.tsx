import { useState } from 'react';
import { InputNumber, Input, Switch, Space, Button, Form, Select } from 'antd';
import Colorpicker from '../colorpicker';
import { dashArr } from '../../helper';
import { renderFormItemOptions } from './helper';
import type { renderFormItemOptionsType } from './helper';
import styles from './index.less';
const { Option } = Select;
const CustomAnimate = () => {
  const [form] = Form.useForm();
  const [gradientType, setGradientType] = useState<any>(0);
  const selectOnchange = (e: any, name: string) => {
    if (name === 'bktype') {
      setGradientType(e);
    }
  };
  const renderItem = (arr: renderFormItemOptionsType[]) => {
    return arr.map((item) => {
      if (item.type === 'inputNumber') {
        return (
          <Form.Item
            label={item.label}
            key={item.name}
            name={item.name}
            initialValue={item.initialValue && item.initialValue}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder={item.placeholder && item.placeholder}
            />
          </Form.Item>
        );
      } else if (item.type === 'colorPick') {
        return (
          <Form.Item label={item.label} name={item.name} key={item.name}>
            <Colorpicker
              color={item.initialColor || ''}
              inputWidth={'100%'}
              onChange={(c: string) => {
                console.log(c);
              }}
            />
          </Form.Item>
        );
      } else if (item.type === 'selectLine') {
        return (
          <Form.Item label={item.label} name={item.name} key={item.name}>
            <Select style={{ width: '100%' }}>
              {dashArr.map((n, index: number) => {
                if (n.dash !== 0) {
                  return (
                    <Option value={n.dash} key={index}>
                      <div data-v-458b24ee="" key={index}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          version="1.1"
                          style={{ height: 20 }}
                        >
                          <g fill="none" stroke="black" strokeWidth={'1'}>
                            <path strokeDasharray={n.lineDash.join(' ')} d="M0 9 l85 0" />
                          </g>
                        </svg>
                      </div>
                    </Option>
                  );
                }
              })}
            </Select>
          </Form.Item>
        );
      } else if (item.type === 'switch') {
        return (
          <Form.Item label={item.label} valuePropName="checked" name={item.name} key={item.name}>
            <Switch />
          </Form.Item>
        );
      } else if (item.type === 'select') {
        const mainItem = (
          <Form.Item
            label={item.label}
            name={item.name}
            key={item.name}
            initialValue={item.initialValue && item.initialValue}
          >
            <Select style={{ width: '100%' }} onChange={(e) => selectOnchange(e, item.name)}>
              {item.option &&
                item.option.length > 0 &&
                item.option.map((item) => (
                  <Option value={item.value && item.value} key={item.value}>
                    {item.label}
                  </Option>
                ))}
            </Select>
          </Form.Item>
        );
        if (item.renderOtherItem && Object.keys(item.renderOtherItem).length > 0) {
          return (
            <>
              {mainItem}
              {gradientType}
              {gradientType === 0 && renderItem(item.renderOtherItem.none)}
              {gradientType === 1 && renderItem(item.renderOtherItem.linear)}
              {gradientType === 2 && renderItem(item.renderOtherItem.radial)}
            </>
          );
        }
        return mainItem;
      }
      return null;
    });
  };
  return (
    <div className={styles.formContainer}>
      <Form
        form={form}
        labelCol={{ span: 10 }}
        wrapperCol={{ span: 14 }}
        labelAlign="left"
        layout="horizontal"
        colon={false}
      >
        {renderItem(renderFormItemOptions)}
      </Form>
    </div>
  );
};

export default CustomAnimate;
