import type { PropsWithChildren } from 'react';
import React, { useState } from 'react';
import type { Pen, Event } from '@topology/core';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import { Button, Form, Col, Select, Row, Input, Popconfirm } from 'antd';
import { DeleteOutlined, DownOutlined, RightOutlined } from '@ant-design/icons';
import styles from './index.less';
import pStyles from '../index.less';
import { ACTIVE_LABEL, ACTIVE_TYPE, event_name } from '../helper';
import { EMIT_LABEL, EMIT_TYPE } from '@/pages/Sugar/helper';
import { config } from '@/pages/Sugar/helper';
const { TextArea } = Input;
import NewFolder from '@/pages/Sugar/candy/components/newFolder';
import message from '#/components/Message';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';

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
  const onDelete = (index, activeId) => {
    config.onDeletePartition([activeId]);
    setEvents(events.filter((n, j) => j !== index));
  };
  const handleEvent = (value, key, index) => {
    const newData = events.slice();
    newData[index][key] = value;
    setEvents(newData);
  };
  if (OPERATION_TYPE.CONTROL === props.operationType) return null;
  return (
    <div className={styles.eventTab}>
      {events?.length < 1 ? (
        <div className={styles.eventTab_add}>
          <Button type="primary" onClick={addEvent}>
            添加事件
          </Button>
        </div>
      ) : null}
      {events.map((item, index) => {
        return (
          <EventComp
            key={index}
            // @ts-ignore
            penName={activePen.cname ?? activePen.name}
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
  penName?: string;
  activeId?: string;
  onDelete: Function;
  handleEvent: Function;
}

function EventComp(props: IEventComp) {
  const { onDelete, index, name, penName, action, value, handleEvent, params, activeId } = props;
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
  const eventContent = () => {
    switch (action) {
      case ACTIVE_TYPE.JS:
        return (
          <TextArea
            placeholder="请输入自定义代码"
            onChange={(e) => handleEvent(e.target.value, 'value', index)}
            rows={6}
          />
        );
      case ACTIVE_TYPE.EMIT:
        return (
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
        );
      default:
        return (
          // @ts-ignore
          <Input value={value} onChange={(e) => handleEvent(e.target.value, 'value', index)} />
        );
    }
  };
  const otherContent = () => {
    switch (action) {
      case ACTIVE_TYPE.EMIT:
        return (
          <div className={styles.event_content}>
            <div className={styles.event_content_title}>参数</div>
            <Input value={params} onChange={(e) => handleEvent(e.target.value, 'params', index)} />
          </div>
        );
      default:
        break;
    }
  };
  return (
    <div className={styles.event}>
      <div className={styles.event_title}>
        <span>
          事件
          <Popconfirm
            title="确定删除吗?"
            onConfirm={() => onDelete(index, activeId)}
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
              {Object.keys(event_name).map((item, ind) => {
                return (
                  <Select.Option value={item} key={ind}>
                    {event_name[item]}
                  </Select.Option>
                );
              })}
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
            {eventContent()}
          </div>
          {otherContent()}
          {action === ACTIVE_TYPE.EMIT &&
          // @ts-ignore
          [EMIT_TYPE.CALL_BACK, EMIT_TYPE.OPEN_MODAL].includes(value) ? (
            <>
              <div className={`${pStyles.cell_flex} ${pStyles.spaceAround}`}>
                {Object.values(config.partitionData).find((b) => b.id === activeId) ? null : (
                  <Button
                    className={pStyles.button}
                    type={'primary'}
                    onClick={async () => {
                      if (activeId) {
                        if (value === EMIT_TYPE.OPEN_MODAL) {
                          const res: any = await NewFolder.show({
                            title: '分图名称',
                            name: 'label',
                          });
                          if (res.index === 0) return;
                          if (
                            // @ts-ignore
                            Object.values(config.partitionData).find(
                              (b) => b.label === res.data.label,
                            ) ||
                            ['主页', '一次主接线图'].includes(res?.data?.label)
                          ) {
                            return message.error('已经存在该名称');
                          }
                          config.onCreatPartition({
                            id: activeId,
                            value: activeId,
                            label: res?.data?.label ?? `${activeId}-${penName}`,
                            formType: 'btn',
                          });
                        }
                        config.onChangeTopologyData(
                          value === EMIT_TYPE.CALL_BACK ? 'main' : activeId,
                        );
                      }
                    }}
                  >
                    模拟切换
                  </Button>
                )}
                {Object.values(config.partitionData).find((b) => b.id === activeId) ? (
                  <Button
                    className={pStyles.button}
                    type={'primary'}
                    onClick={async () => {
                      if (activeId) {
                        if (value === EMIT_TYPE.OPEN_MODAL) {
                          const res: any = await NewFolder.show({
                            title: '修改分图名称',
                            name: 'label',
                            // @ts-ignore
                            label:
                              Object.values(config.partitionData).find((b) => b.id === activeId)
                                ?.label ?? '',
                          });
                          if (res.index === 0) return;
                          if (
                            // @ts-ignore
                            Object.values(config.partitionData).find(
                              (b) => b.id !== activeId && b.label === res.data.label,
                            ) ||
                            ['主页', '一次主接线图'].includes(res?.data?.label)
                          ) {
                            return message.error('已经存在该名称');
                          }
                          config.onCreatPartition({
                            id: activeId,
                            value: activeId,
                            label: res?.data?.label ?? `${activeId}-${penName}`,
                            formType: 'btn',
                          });
                        }
                        config.onChangeTopologyData(
                          value === EMIT_TYPE.CALL_BACK ? 'main' : activeId,
                        );
                      }
                    }}
                  >
                    修改名称
                  </Button>
                ) : null}
              </div>
            </>
          ) : null}
        </>
      ) : (
        ''
      )}
    </div>
  );
}
