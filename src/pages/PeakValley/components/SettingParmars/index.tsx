import React, { useState, useEffect } from 'react';
import { Spin, Divider, ConfigProvider, Space, Button } from 'antd';
import { EmptyRender } from '#/base/TMainBasePage';
import TableList from '../TableList';
import MessageModal from '../MessageModal';
import { MinusCircleFilled } from '@ant-design/icons';
import { PlusOutlined } from '#/utils/antdIcons';
import { timeIntervalColumns, handelColumns, getNextNumber } from './helper';
import type { settingParmarsProps } from './helper';
import zhCN from 'antd/es/locale/zh_CN';
import styles from './index.less';

const SettingParmars: React.FC<settingParmarsProps> = ({
  timeInterval,
  loading,
  timeZoneList,
  mode,
  onCloseModel,
}) => {
  const [currentIntervalList, setCurrentIntervalList] = useState(timeInterval ?? []);
  useEffect(() => {
    setCurrentIntervalList(timeInterval);
  }, [timeInterval]);

  const canCelOk = () => {
    onCloseModel && onCloseModel();
  };
  const onCancel = () => {
    MessageModal.show(canCelOk, '当前信息将不被保存，是否继续？');
  };
  const addOneOneInterval = () => {
    const res = getNextNumber(currentIntervalList);
    setCurrentIntervalList([
      ...currentIntervalList,
      {
        name: `时段表${res}`,
        list: [],
      },
    ]);
  };
  const delOneInterval = (name: string) => {
    const _ok = () => {
      const _newData = currentIntervalList.filter((item) => item.name !== name);
      setCurrentIntervalList(_newData);
    };
    MessageModal.show(_ok, `当前${name}信息将被删除，是否继续？`);
  };
  const getColumns = () => {
    const _newOptions = currentIntervalList.map((item) => ({
      title: item.name as string,
      value: item.id as string,
    }));
    return handelColumns(_newOptions);
  };
  const rendertimeIntervalList = () => {
    return (
      <>
        {currentIntervalList.length > 0 &&
          currentIntervalList.map((item) => (
            <div key={item.name} className={styles.oneTable}>
              {mode === 'edit' ? (
                <div className={styles.delIconBox} onClick={() => delOneInterval(item.name)}>
                  <MinusCircleFilled className={styles.delIcon} />
                </div>
              ) : null}
              <TableList
                title={item.name}
                list={item.list}
                columns={timeIntervalColumns}
                mode={mode}
              />
            </div>
          ))}
        {mode === 'edit' ? (
          <div className={styles.addOneTime} onClick={addOneOneInterval}>
            <div className={styles.addOnIcon}>
              <PlusOutlined className={styles.plusIcon} />
            </div>
          </div>
        ) : null}
      </>
    );
  };
  const renderContent = () => {
    if (loading) {
      return (
        <div className={styles.loading}>
          <Spin />
        </div>
      );
    }
    if (timeZoneList.length === 0) {
      return <EmptyRender isBorder={false} isDack message={'暂无数据'} />;
    }
    return (
      <div className={styles.content}>
        <div className={styles.content_parmars}>参数设定</div>
        <div className={styles.timeTable}>
          <TableList title="时区表" list={timeZoneList} columns={getColumns()} mode={mode} />
          <Divider type="vertical" style={{ margin: '0 20px', height: '100%' }} />
          <div className={styles.timeInterval}>{rendertimeIntervalList()}</div>
        </div>
        {mode === 'edit' ? (
          <div className={styles.footer}>
            <Space>
              <Button onClick={onCancel}>取消</Button>
              <Button type="primary">确认下发</Button>
            </Space>
          </div>
        ) : null}
      </div>
    );
  };
  return <ConfigProvider locale={zhCN}>{renderContent()}</ConfigProvider>;
};

export default SettingParmars;
