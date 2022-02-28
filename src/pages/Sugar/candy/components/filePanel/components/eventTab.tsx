import type { PropsWithChildren } from 'react';
import React, { useState } from 'react';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import { Button, Form, Col, Select, Row, Input, Popconfirm } from 'antd';
import { DeleteOutlined, DownOutlined, RightOutlined } from '@ant-design/icons';
import styles from './index.less';
const { TextArea } = Input;
interface IEvents {
  type: string | number;
  action: string | number;
  value: string;
}
export default function (props: PropsWithChildren<PanelProps>) {
  const [events, setEvents] = useState<IEvents[]>([]);
  const addEvent = () => {
    setEvents([
      ...events,
      {
        type: '0',
        action: '0',
        value: '',
      },
    ]);
  };
  const onDelete = (index) => {
    setEvents(events.filter((n, j) => j !== index));
  };
  const handleEvent = (value, key, index) => {
    const newData = events.slice();
    newData[index][key] = value;
    setEvents(newData);
  };
  return (
    <div className={styles.eventTab}>
      <div className={styles.eventTab_add}>
        <Button type="primary" onClick={addEvent}>
          添加事件
        </Button>
      </div>
      {events.map((item, index) => {
        return (
          <EventComp
            key={index}
            index={index}
            onDelete={onDelete}
            {...item}
            handleEvent={handleEvent}
          />
        );
      })}
    </div>
  );
}
interface IEventComp extends IEvents {
  index: number;
  onDelete: Function;
  handleEvent: Function;
}

function EventComp(props: IEventComp) {
  const { onDelete, index, type, action, value, handleEvent } = props;
  const [open, setOpen] = useState(true);
  const valueStr = {
    '0': '链接地址',
    '1': '动画标签',
    '2': '函数代码',
    '3': '链接地址',
  };
  return (
    <div className={styles.event}>
      <div className={styles.event_title}>
        <span>
          事件
          <Popconfirm
            title="确定删除吗?"
            onConfirm={() => onDelete(index)}
            okText="确定"
            cancelText="取消"
          >
            <DeleteOutlined className={styles.event_delete} />
          </Popconfirm>
        </span>
        <span onClick={() => setOpen(!open)} style={{ cursor: 'pointer' }}>
          {open ? (
            <DownOutlined className={styles.foldPanel_header_icon} />
          ) : (
            <RightOutlined className={styles.foldPanel_header_icon} />
          )}
        </span>
      </div>
      {open ? (
        <>
          <div className={styles.event_content}>
            <div className={styles.event_content_title}>事件类型</div>
            <Select
              placeholder="请选择事件类型"
              value={type}
              onChange={(e) => handleEvent(e, 'type', index)}
            >
              <Select.Option value="0">单击</Select.Option>
              <Select.Option value="1">双击</Select.Option>
              <Select.Option value="2">webSocket事件</Select.Option>
              <Select.Option value="3">MQTT</Select.Option>
            </Select>
          </div>
          <div className={styles.event_content}>
            <div className={styles.event_content_title}>事件行为</div>
            <Select
              value={action}
              onChange={(e) => handleEvent(e, 'action', index)}
              placeholder="请选择事件行为"
            >
              <Select.Option value="0">跳转链接</Select.Option>
              <Select.Option value="1">执行动画</Select.Option>
              <Select.Option value="2">执行函数</Select.Option>
              <Select.Option value="4">更新属性数据</Select.Option>
            </Select>
          </div>

          <div className={styles.event_content}>
            <div className={styles.event_content_title}>{valueStr[action]}</div>
            {action === '2' ? (
              <TextArea
                placeholder="请输入自定义代码"
                onChange={(e) => handleEvent(e.target.value, 'value', index)}
                rows={6}
              />
            ) : (
              <Input value={value} onChange={(e) => handleEvent(e.target.value, 'value', index)} />
            )}
          </div>
        </>
      ) : (
        ''
      )}
    </div>
  );
}
