import React, { useState } from 'react';
import { Col, Collapse, Row, Select, InputNumber, Input, Switch, Space, Button, Form } from 'antd';
import { PlayCircleOutlined, PauseCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import type { Pen } from '@topology/core';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import styles from './animateTab.less';
const { Panel } = Collapse;
const { Option } = Select;

interface TrPen extends Pen {
  data?: any;
  cType?: string;
  attributeList?: any[];
  staticParams?: object;
}
interface selectAnimateType {
  value: string;
  label: string;
  time?: string | number;
  animate?: any[];
}
const bob = [
  {
    duration: 100,
    y: 10,
  },
  {
    duration: 200,
    y: -10,
  },
];
const leftRightBeat = [
  {
    duration: 100,
    x: 10,
  },
  {
    duration: 200,
    x: -10,
  },
];
const heartbeat = [
  {
    duration: 100,
    scale: 1.2,
  },
  {
    duration: 200,
    scale: 0.8,
  },
];
const success = [
  {
    duration: 100,
  },
  {
    duration: 200,
    color: 'green',
  },
];
const selectData: selectAnimateType[] = [
  { value: 'none', label: '无', time: '', animate: undefined },
  { value: 'bob', label: '上下跳动', time: 400, animate: bob },
  { value: 'leftRightBeat', label: '左右跳动', animate: leftRightBeat },
  { value: 'heartbeat', label: '心跳', animate: heartbeat },
  { value: 'success', label: '成功', animate: success },
  { value: 'warning', label: '警告' },
  { value: 'error', label: '错误' },
  { value: 'parade', label: '炫耀' },
];
const AnimateTab: React.FC<PanelProps> = (props) => {
  const [form] = Form.useForm();
  const [currentSelect, setCurrentSelect] = useState<selectAnimateType>(selectData[0]);
  const activePen: TrPen = props.config.getTopology()?.store?.active?.[0] ?? {};

  const animateChange = (value: string) => {
    const newselectData = selectData.filter((item) => item.value === value)[0];
    setCurrentSelect(newselectData);
  };
  const playAnimate = () => {
    const values = form.getFieldsValue();
    props.config.getTopology()?.setValue({
      id: activePen.id,
      frames: currentSelect.animate ?? [],
      animateCycle: Number(values.cycleTimes),
    });
    props.config.getTopology()?.startAnimate(activePen.id);
  };
  const pauseAnimate = () => {
    props.config.getTopology()?.pauseAnimate(activePen.id);
  };
  const stopAnimate = () => {
    props.config.getTopology()?.stopAnimate(activePen.id);
  };
  const renderHeader = () => {
    return <span style={{ fontWeight: '600' }}>动画</span>;
  };

  return (
    <Collapse bordered={false} defaultActiveKey={['1']} ghost={true} expandIconPosition="right">
      <Panel header={renderHeader()} key="1" className={styles.panelContainer}>
        <Form
          form={form}
          labelCol={{ span: 10 }}
          wrapperCol={{ span: 14 }}
          labelAlign="left"
          layout="horizontal"
          colon={false}
        >
          <Form.Item label="时长" name="time">
            <span>{currentSelect.time}</span>
          </Form.Item>
          <Form.Item label="动画效果" name="type">
            <Select style={{ width: 120 }} onChange={animateChange}>
              {selectData.map((item) => (
                <Option value={item.value} key={item.value}>
                  {item.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="循环次数" name="cycleTimes" initialValue={1}>
            <InputNumber style={{ width: 120 }} />
          </Form.Item>
          <Form.Item label="下一个动画" name="next">
            <Input placeholder="id" style={{ width: 120 }} />
          </Form.Item>
          <Form.Item label="自动播放" valuePropName="autoPlay">
            <Switch />
          </Form.Item>
          <Form.Item label="保持动画状态" valuePropName="stayPlay">
            <Switch />
          </Form.Item>
          <Form.Item label="线性播放" valuePropName="linePlay">
            <Switch />
          </Form.Item>
        </Form>
        <Row className={`${styles.oneRow}`}>
          <Col span={24}>
            <Space>
              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                style={{ padding: '5px 7px' }}
                onClick={playAnimate}
              >
                播放
              </Button>
              <Button
                type="primary"
                icon={<PauseCircleOutlined />}
                style={{ padding: '5px 7px' }}
                onClick={pauseAnimate}
              >
                暂停
              </Button>
              <Button
                type="primary"
                icon={<CloseCircleOutlined />}
                style={{ padding: '5px 7px' }}
                onClick={stopAnimate}
              >
                停止
              </Button>
            </Space>
          </Col>
        </Row>
      </Panel>
    </Collapse>
  );
};

export default AnimateTab;
