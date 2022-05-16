import React, { useState, useImperativeHandle } from 'react';
import {
  InputNumber,
  Input,
  Switch,
  Form,
  Select,
  Button,
  Collapse,
  Divider,
  Row,
  Col,
  Popconfirm,
} from 'antd';
import { DeleteTwoTone } from '@ant-design/icons';
import Colorpicker from '../colorpicker';
import { dashArr } from '../../helper';
import { renderFormItemOptions } from './helper';
import type { renderFormItemOptionsType } from './helper';
import styles from './index.less';
import _ from 'lodash';

const { Option } = Select;
const { TextArea } = Input;
const { Panel } = Collapse;
interface animateFramesDataType {
  formName: string;
  data: Object;
}
const CustomAnimate = (props, ref: any) => {
  const [gradientType, setGradientType] = useState<any>(0);
  const [strokeLineType, setStrokeLineType] = useState<any>(0);
  const [animateFramesData, setAnimateFramesData] = useState<animateFramesDataType[]>([]);
  useImperativeHandle(
    ref,
    () => ({
      getFormValues: () => {
        const frames: any[] = [];
        animateFramesData.forEach((item) => {
          frames.push(item.data);
        });
        return frames;
      },
    }),
    [animateFramesData],
  );

  const addOneFrame = () => {
    const newFrame = {
      formName: `frame${animateFramesData.length + 1}`,
      data: {},
    };
    setAnimateFramesData(_.cloneDeep([...animateFramesData, newFrame]));
  };
  const deleteOneFrame = (name: string) => {
    const newAnimateFramesData = animateFramesData.filter((item) => item.formName !== name);
    setAnimateFramesData(_.cloneDeep(newAnimateFramesData));
  };
  const selectOnchange = (e: any, name: string) => {
    if (name === 'bkType') {
      setGradientType(e);
    } else if (name === 'strokeType') {
      setStrokeLineType(e);
    }
  };
  const onTotalFromChange = (name: string, { changedFields, forms }) => {
    const _animateFramesData = animateFramesData.map((item) => {
      if (item.formName === name) {
        const formData = forms[name].getFieldsValue();
        const _values = {};
        for (const key in formData) {
          if (formData[key] !== undefined) {
            _values[key] = formData[key];
          }
        }
        item.data = { ..._values };
      }
      return item;
    });
    setAnimateFramesData(_.cloneDeep(_animateFramesData));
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
          if (item.name === 'bkType') {
            return (
              <>
                {mainItem}
                {gradientType === 0 && renderItem(item.renderOtherItem.none)}
                {gradientType === 1 && renderItem(item.renderOtherItem.linear)}
                {gradientType === 2 && renderItem(item.renderOtherItem.radial)}
              </>
            );
          } else if (item.name === 'strokeType') {
            return (
              <>
                {mainItem}
                {strokeLineType === 0 && renderItem(item.renderOtherItem.none)}
                {strokeLineType === 1 && renderItem(item.renderOtherItem.linear)}
              </>
            );
          }
        }
        return mainItem;
      } else if (item.type === 'textArea') {
        return (
          <Form.Item label={item.label} name={item.name} key={item.name}>
            <TextArea rows={item.rows} />
          </Form.Item>
        );
      }
      return null;
    });
  };
  return (
    <div className={styles.formContainer}>
      <div className={styles.btn}>
        <Button type="primary" style={{ width: '100%' }} onClick={addOneFrame}>
          新增动画帧
        </Button>
      </div>
      <Form.Provider onFormChange={onTotalFromChange}>
        <Collapse ghost expandIconPosition="right">
          {animateFramesData.map((item, index) => {
            return (
              <Panel
                key={item.formName}
                header={
                  <Row className={styles.header}>
                    <Col className={styles.words} span={20}>
                      动画帧{index + 1}/{animateFramesData.length}
                    </Col>
                    <Col span={4}>
                      <Popconfirm
                        placement="top"
                        title={'确定要删除吗？'}
                        onConfirm={() => deleteOneFrame(item.formName)}
                        okText="是"
                        cancelText="否"
                      >
                        <DeleteTwoTone twoToneColor="#ee3f4d" />
                      </Popconfirm>
                    </Col>
                  </Row>
                }
              >
                <Form
                  name={item.formName}
                  labelCol={{ span: 10 }}
                  wrapperCol={{ span: 14 }}
                  labelAlign="left"
                  layout="horizontal"
                  colon={false}
                >
                  {renderItem(renderFormItemOptions)}
                </Form>
                {/* <Divider style={{ marginTop: '8px' }} /> */}
              </Panel>
            );
          })}
        </Collapse>
      </Form.Provider>
    </div>
  );
};

export default React.forwardRef(CustomAnimate);
