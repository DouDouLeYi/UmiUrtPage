import type { PropsWithChildren } from 'react';
import React, { useState } from 'react';
import type { Pen, Event } from '@topology/core';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import { Button, Form, Col, Select, Row, Input, Popconfirm } from 'antd';
import { DeleteOutlined, DownOutlined, RightOutlined } from '@ant-design/icons';
import styles from './index.less';
const { TextArea } = Input;

export default function (props: PropsWithChildren<PanelProps>) {
  const activePen: Pen = props.config.getTopology()?.store?.active?.[0] ?? {};
  const [events, setEvents] = useState<Event[]>(activePen.events ?? []);
  const addEvent = () => {
    setEvents([
      ...events,
      {
        name: 'click',
        action: 0,
        value: '',
      },
    ]);
  };
  React.useEffect(() => {
    props.config.getTopology()?.setValue({ id: activePen.id, events: events });
  }, [events]);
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
interface IEventComp extends Event {
  index: number;
  onDelete: Function;
  handleEvent: Function;
}

function EventComp(props: IEventComp) {
  const { onDelete, index, name, action, value, handleEvent } = props;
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
              value={name}
              onChange={(e) => handleEvent(e, 'name', index)}
            >
              <Select.Option value="active">选中</Select.Option>
              <Select.Option value="inactive">取消选中</Select.Option>
              <Select.Option value="click">单击</Select.Option>
              <Select.Option value="dblclick">双击</Select.Option>
              <Select.Option value="enter">鼠标进入</Select.Option>
              <Select.Option value="leave">鼠标离开</Select.Option>
              <Select.Option value="mousedown">鼠标按下</Select.Option>
              <Select.Option value="mouseup">鼠标抬起</Select.Option>
              <Select.Option value="valueUpdate">数据更新</Select.Option>
            </Select>
          </div>
          <div className={styles.event_content}>
            <div className={styles.event_content_title}>事件行为</div>
            <Select
              value={String(action)}
              onChange={(e) => handleEvent(Number(e), 'action', index)}
              placeholder="请选择事件行为"
            >
              <Select.Option value="0">跳转链接</Select.Option>
              <Select.Option value="1">更改属性</Select.Option>
              <Select.Option value="2">执行动画</Select.Option>
              <Select.Option value="3">暂停动画</Select.Option>
              <Select.Option value="4">停止动画</Select.Option>
              <Select.Option value="5">执行JavaStript</Select.Option>
              <Select.Option value="6">执行Window函数</Select.Option>
              <Select.Option value="7">自定义消息</Select.Option>
            </Select>
          </div>

          <div className={styles.event_content}>
            <div className={styles.event_content_title}>{valueStr[action]}</div>
            {action === 5 ? (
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
