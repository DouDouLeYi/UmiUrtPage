import type { PropsWithChildren } from 'react';
import React, { useState } from 'react';
import type { Pen, Event } from '@topology/core';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import { Button, Form, Col, Select, Row, Input, Popconfirm } from 'antd';
import { DeleteOutlined, DownOutlined, RightOutlined } from '@ant-design/icons';
import styles from './index.less';
import pStyles from '../index.less';
import { ACTIVE_LABEL, ACTIVE_TYPE } from '../helper';
import { EMIT_LABEL, EMIT_TYPE } from '@/pages/Sugar/helper';
import { config } from '@/layouts/SugarLayout';
const { TextArea } = Input;

export default function (props: PropsWithChildren<PanelProps>) {
  const activePen: Pen = props.config.getTopology()?.store?.active?.[0] ?? {};
  const [events, setEvents] = useState<Event[]>(activePen.events ?? []);
  const addEvent = () => {
    setEvents([
      ...events,
      {
        name: 'click',
        action: ACTIVE_TYPE.EMIT,
        value: 'openModal',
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
            activeId={activePen.id}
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
  activeId?: string;
  onDelete: Function;
  handleEvent: Function;
}

function EventComp(props: IEventComp) {
  const { onDelete, index, name, action, value, handleEvent, params, activeId } = props;
  const [open, setOpen] = useState(true);
  const valueStr = {
    [ACTIVE_TYPE.LINK]: '链接地址',
    [ACTIVE_TYPE.CHANGE]: '更改属性',
    [ACTIVE_TYPE.START_ANIMATION]: '动画标签',
    [ACTIVE_TYPE.SUSPEND_ANIMATION]: '动画标签',
    [ACTIVE_TYPE.STOP_ANIMATION]: '动画标签',
    [ACTIVE_TYPE.JS]: '函数参数',
    [ACTIVE_TYPE.WINDOW]: '函数名称',
    [ACTIVE_TYPE.EMIT]: '消息名',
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
              onChange={(e) => {
                handleEvent(Number(e), 'action', index);
                handleEvent('', 'value', index);
              }}
              placeholder="请选择事件行为"
            >
              {Object.keys(ACTIVE_LABEL).map((item, ind) => {
                return (
                  <Select.Option value={item} key={ind}>
                    {ACTIVE_LABEL[item]}
                  </Select.Option>
                );
              })}
            </Select>
          </div>

          <div className={styles.event_content}>
            <div className={styles.event_content_title}>{valueStr[action]}</div>
            {action === ACTIVE_TYPE.JS ? (
              <TextArea
                placeholder="请输入自定义代码"
                onChange={(e) => handleEvent(e.target.value, 'value', index)}
                rows={6}
              />
            ) : action === ACTIVE_TYPE.EMIT ? (
              <Select
                value={String(value)}
                onChange={(e) => handleEvent(String(e), 'value', index)}
                placeholder="请输入自定义消息"
              >
                {Object.keys(EMIT_LABEL).map((item, ind) => {
                  return (
                    <Select.Option value={item} key={ind}>
                      {EMIT_LABEL[item]}
                    </Select.Option>
                  );
                })}
              </Select>
            ) : (
              <Input value={value} onChange={(e) => handleEvent(e.target.value, 'value', index)} />
            )}
          </div>
          {action === ACTIVE_TYPE.EMIT ? (
            <div className={styles.event_content}>
              <div className={styles.event_content_title}>参数</div>
              <Input
                value={params}
                onChange={(e) => handleEvent(e.target.value, 'params', index)}
              />
            </div>
          ) : (
            ''
          )}
          {action === ACTIVE_TYPE.EMIT &&
          [EMIT_TYPE.CALL_BACK, EMIT_TYPE.OPEN_MODAL].includes(value) ? (
            <div className={`${pStyles.cell_flex} ${pStyles.middle}`}>
              <Button
                className={pStyles.button}
                type={'primary'}
                onClick={() => {
                  if (activeId) {
                    config.onChangeTopologyData(value === EMIT_TYPE.CALL_BACK ? 'main' : activeId);
                  }
                }}
              >
                模拟切换
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        ''
      )}
    </div>
  );
}
