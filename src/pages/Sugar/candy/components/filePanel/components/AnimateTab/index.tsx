import React, { useState, useEffect, useRef } from 'react';
import {
  Col,
  Row,
  Select,
  InputNumber,
  Input,
  Switch,
  Space,
  Button,
  Form,
  Slider,
  Drawer,
} from 'antd';
import { PlayCircleOutlined, PauseCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import Colorpicker from '../colorpicker';
import CustomAnimate from '../CustomAnimate';
import { dashArr } from '../../helper';
import { selectData, lineAnimateTypeSelectData } from './helper';
import type { TrPen, selectAnimateType } from './helper';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import styles from './index.less';
import { forIn } from 'lodash';

const { Option } = Select;

const AnimateTab: React.FC<PanelProps> = (props) => {
  const [form] = Form.useForm();
  const [currentSelect, setCurrentSelect] = useState<selectAnimateType>(selectData[0]);
  const [lineSelect, setLineSelect] = useState<number>(0);
  const [customAnimateVisible, setCustomAnimateVisible] = useState(false);
  const [customAnimateFrames, setCustomAnimateFrames] = useState<any>({});
  const customAnimateFormRef = useRef<HTMLDivElement>();

  const activePen: TrPen = props.config.getTopology()?.store?.active?.[0] ?? {};
  useEffect(() => {
    const preValue = JSON.parse(sessionStorage.getItem('animateValue') ?? '{}');
    form.setFieldsValue(preValue);
    if (preValue.type) {
      const preSelect = selectData.filter((item) => item.value === preValue.type)[0];
      setCurrentSelect(preSelect);
    }
    if (preValue.lineAnimateType) {
      setLineSelect(preValue.lineAnimateType);
    }
  }, []);
  useEffect(() => {
    sessionStorage.removeItem('animateValue');
  }, [activePen]);
  const onValuesChange = (changedValues: Object, allValues: Object) => {
    sessionStorage.setItem('animateValue', JSON.stringify(allValues));
  };
  const animateChange = (value: string) => {
    const newselectData = selectData.filter((item) => item.value === value)[0];
    setCurrentSelect(newselectData);
  };
  const autoPlayChange = async (checked: boolean) => {
    const values = form.getFieldsValue();
    props.config.getTopology()?.setValue({
      id: activePen.id,
      frames: currentSelect.animate ?? [],
      animateCycle: Number(values.cycleTimes),
      nextAnimate: values.next,
      autoPlay: checked,
      linear: values.linePlay ?? true,
      keepAnimateState: false,
    });
  };
  const lineAnimateChange = (value: number) => {
    setLineSelect(value);
  };
  const isAnimateReverse = (checked: boolean) => {
    const values = form.getFieldsValue();
    props.config.getTopology()?.setValue({
      id: activePen.id,
      ...values,
      animateReverse: checked,
    });
  };
  const playAnimate = () => {
    const values = form.getFieldsValue();
    if (activePen.name !== 'line') {
      let frames: any[] = [];
      if (currentSelect.value === 'custom') {
        frames = [{ ...customAnimateFrames }];
      } else {
        frames = currentSelect.animate ?? [];
      }
      props.config.getTopology()?.setValue({
        id: activePen.id,
        frames: frames,
        animateCyle: Number(values.cycleTimes),
        nextAnimate: values.next,
        autoPlay: values.autoPlay ?? true,
        linear: values.linePlay ?? true,
        keepAnimateState: false,
      });
    } else {
      switch (values.lineAnimateType) {
        case 0:
          props.config.getTopology()?.setValue({
            id: activePen.id,
            lineAnimateType: 0,
            animateColor: values.animateColor,
            animateSpan: values.animateSpan,
            animateReverse: values.animateReverse,
          });
          break;
        case 1:
          const dashType = dashArr.filter((item) => item.dash === values.animateLineDash)[0]
            .lineDash ?? [5, 5];
          props.config.getTopology()?.setValue({
            id: activePen.id,
            lineAnimateType: 1,
            animateColor: values.animateColor,
            animateSpan: values.animateSpan,
            animateReverse: values.animateReverse,
            animateLineDash: dashType,
          });
          break;
        case 2:
          props.config.getTopology()?.setValue({
            id: activePen.id,
            lineAnimateType: 2,
            animateColor: values.animateColor,
            animateSpan: values.animateSpan,
            animateReverse: values.animateReverse,
            animateDotSize: values.animateDotSize,
          });
          break;
      }
    }
    props.config.getTopology()?.startAnimate(activePen.id);
    console.log('kkzk', props.config.getTopology());
  };
  const animateLineChange = (value: number) => {
    const values = form.getFieldsValue();
    const dashType = dashArr.filter((item) => item.dash === value)[0].lineDash;
    props.config.getTopology()?.setValue({
      id: activePen.id,
      lineAnimateType: 1,
      animateColor: values.animateColor,
      animateSpan: values.animateSpan,
      animateReverse: values.animateReverse,
      animateLineDash: dashType,
    });
  };
  const animateDtSizeChange = (size: number) => {
    const values = form.getFieldsValue();
    props.config.getTopology()?.setValue({
      id: activePen.id,
      lineAnimateType: 2,
      animateColor: values.animateColor,
      animateSpan: values.animateSpan,
      animateReverse: values.animateReverse,
      animateDotSize: size,
    });
  };
  const pauseAnimate = () => {
    props.config.getTopology()?.pauseAnimate(activePen.id);
  };
  const stopAnimate = () => {
    props.config.getTopology()?.stopAnimate(activePen.id);
  };

  const drawerClose = () => {
    setCustomAnimateVisible(false);
    const values = customAnimateFormRef.current?.getFormValues();
    const _values = {};
    for (const key in values) {
      if (values[key] !== undefined) {
        _values[key] = values[key];
      }
    }
    setCustomAnimateFrames({ ..._values });
  };
  const renderLineOrOtherAnimate = () => {
    if (activePen.name === 'line') {
      return (
        <>
          <Form.Item label="动画效果" name="lineAnimateType" initialValue={lineSelect}>
            <Select style={{ width: '100%' }} onChange={lineAnimateChange}>
              {lineAnimateTypeSelectData.map((item) => (
                <Option value={item.value} key={item.value}>
                  {item.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
          {lineSelect === 1 && (
            <Form.Item label="动画线条" name="animateLineDash" initialValue={1}>
              <Select style={{ width: '100%' }} onChange={animateLineChange}>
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
          )}
          {lineSelect === 2 && (
            <Form.Item label="圆点大小" name="animateDotSize" initialValue={6}>
              <InputNumber
                style={{ width: '100%' }}
                placeholder="最小值6"
                min={6}
                onChange={animateDtSizeChange}
              />
            </Form.Item>
          )}
          <Form.Item label="动画颜色" name="animateColor">
            <Colorpicker
              color={'#ee3f4d'}
              inputWidth={'100%'}
              onChange={(c: string) => {
                console.log(c);
              }}
            />
          </Form.Item>
          <Form.Item label="动画速度" name="animateSpan">
            <Slider defaultValue={1} max={5} />
          </Form.Item>
          <Form.Item label="反向流动" name="animateReverse" valuePropName="checked">
            <Switch onChange={isAnimateReverse} />
          </Form.Item>
        </>
      );
    } else {
      return (
        <>
          <Form.Item label="时长" name="time">
            <span>{currentSelect.time}</span>
          </Form.Item>
          <Form.Item label="动画效果" name="type">
            <Select style={{ width: '100%' }} onChange={animateChange}>
              {selectData.map((item) => (
                <Option value={item.value} key={item.value}>
                  {item.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
          {currentSelect.value === 'custom' && (
            <>
              <Row style={{ height: '25px', lineHeight: '25px', marginBottom: '10px' }}>
                <Col span={14} offset={10}>
                  <span style={{ color: '#1890ff' }} onClick={() => setCustomAnimateVisible(true)}>
                    编辑
                  </span>
                </Col>
              </Row>
              <Drawer
                title="自定义动画"
                placement="right"
                width={250}
                zIndex={2}
                bodyStyle={{ padding: '10px' }}
                visible={customAnimateVisible}
                onClose={drawerClose}
              >
                <CustomAnimate ref={customAnimateFormRef} />
              </Drawer>
            </>
          )}
        </>
      );
    }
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
        onValuesChange={onValuesChange}
      >
        {renderLineOrOtherAnimate()}

        <Form.Item label="循环次数" name="cycleTimes" initialValue={''}>
          <InputNumber style={{ width: '100%' }} placeholder="默认无限循环" />
        </Form.Item>
        <Form.Item label="下一个动画" name="next">
          <Input placeholder="id" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="自动播放" name="autoPlay" valuePropName="checked">
          <Switch onChange={autoPlayChange} />
        </Form.Item>
        <Form.Item label="保持动画状态" valuePropName="checked" name="stayPlay">
          <Switch />
        </Form.Item>
        <Form.Item label="线性播放" valuePropName="checked" name="linePlay">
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
    </div>
  );
};

export default AnimateTab;
