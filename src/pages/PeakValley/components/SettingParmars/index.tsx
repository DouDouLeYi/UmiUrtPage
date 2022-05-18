import React, { useState, useEffect } from 'react';
import { Spin, Divider, ConfigProvider, Space, Button } from 'antd';
import { EmptyRender } from '#/base/TMainBasePage';
import TableList from '../TableList';
import EditTableList from '../EditTableList';
import MessageModal from '../MessageModal';
import { MinusCircleFilled } from '@ant-design/icons';
import { PlusOutlined } from '#/utils/antdIcons';
import { timeIntervalColumns, handelColumns } from './helper';
import type { settingParmarsProps } from './helper';
import zhCN from 'antd/es/locale/zh_CN';
import styles from './index.less';

const SettingParmars: React.FC<settingParmarsProps> = ({
  allTimeListData: { peakValleyTimeBodyList = [], intervalTimeBodyList = [] },
  loading,
  mode,
  onCloseModel,
}) => {
  const [currentIntervalList, setCurrentIntervalList] = useState(intervalTimeBodyList ?? []);
  const [currentPeakValley, setcurrentPeakValley] = useState(() => {
    if (mode === 'edit' && currentIntervalList) {
      return [
        {
          id: 1,
          time_table: '',
          choose_time: '',
        },
      ];
    } else {
      return peakValleyTimeBodyList ?? [];
    }
  });
  const [isValidate, setisValidate] = useState(false);
  const [validateResult, setValidateResult] = useState<boolean[]>([]);
  useEffect(() => {
    if (mode === 'edit' && intervalTimeBodyList.length === 0) {
      setCurrentIntervalList([
        {
          timeIntervalId: 1,
          timeIntervalName: '时段表1',
          intervalTimeChildBodyList: [
            {
              electricityPrice: '',
              id: 1,
              intervalTime: '',
              rateName: '',
            },
          ],
        },
      ]);
    } else {
      setCurrentIntervalList(intervalTimeBodyList);
    }
  }, [intervalTimeBodyList]);

  const onCancel = () => {
    onCloseModel && onCloseModel();
  };

  const sureSubmit = () => {
    setisValidate(true);
    setTimeout(() => {
      if (validateResult.length === 0) {
        MessageModal.show('必填项未填写，请填写');
      } else {
        const res = validateResult.filter((item) => item === false);
        if (res.length > 0) {
          MessageModal.show('必填项未填写，请填写');
        }
      }
    }, 200);
  };
  const addOneOneInterval = () => {
    setCurrentIntervalList([
      ...currentIntervalList,
      {
        timeIntervalId:
          currentIntervalList.length > 0 ? currentIntervalList[length - 1].timeIntervalId : 1,
        timeIntervalName: `时段表${
          currentIntervalList.length > 0 ? currentIntervalList[length - 1].timeIntervalId : 1
        }`,
        intervalTimeChildBodyList: [
          {
            electricityPrice: '',
            id: 1,
            intervalTime: '',
            rateName: '',
          },
        ],
      },
    ]);
  };
  const delOneInterval = (timeIntervalId: string | number, name: string) => {
    const _ok = () => {
      const _newData = currentIntervalList.filter((item) => item.timeIntervalId !== timeIntervalId);
      setCurrentIntervalList(_newData);
    };
    MessageModal.show(`当前${name}信息将被删除，是否继续？`, _ok);
  };
  const getColumns = () => {
    const _newOptions = currentIntervalList.map((item) => ({
      title: item.timeIntervalName as string,
      value: item.timeIntervalId as string,
    }));
    return handelColumns(_newOptions);
  };
  const rendertimeIntervalList = () => {
    return (
      <>
        {currentIntervalList.length > 0 &&
          currentIntervalList.map((item) => (
            <div key={item.timeIntervalId} className={styles.oneTable}>
              {mode === 'edit' ? (
                <>
                  <div
                    className={styles.delIconBox}
                    onClick={() => delOneInterval(item.timeIntervalId, item.timeIntervalName)}
                  >
                    <MinusCircleFilled className={styles.delIcon} />
                  </div>
                  <EditTableList
                    rowKey={item.timeIntervalId}
                    setData={setCurrentIntervalList}
                    currentIntervalList={currentIntervalList}
                    title={item.timeIntervalName}
                    list={item.intervalTimeChildBodyList}
                    isValidate={isValidate}
                    setValidate={setValidateResult}
                    //@ts-ignore
                    columns={timeIntervalColumns}
                  />
                </>
              ) : (
                <TableList
                  rowKey={item.timeIntervalId}
                  title={item.timeIntervalName}
                  list={item.intervalTimeChildBodyList}
                  //@ts-ignore
                  columns={timeIntervalColumns}
                />
              )}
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
    if (peakValleyTimeBodyList.length === 0 && mode === 'view') {
      return <EmptyRender isBorder={false} isDack message={'暂无数据'} />;
    }
    return (
      <div className={styles.content}>
        <div className={styles.content_parmars}>参数设定</div>
        <div className={styles.timeTable}>
          {mode === 'edit' ? (
            <EditTableList
              title="时区表"
              rowKey="id"
              setData={setcurrentPeakValley}
              isValidate={isValidate}
              list={currentPeakValley}
              setValidate={setValidateResult}
              //@ts-ignore
              columns={getColumns()}
            />
          ) : (
            <TableList
              title="时区表"
              list={peakValleyTimeBodyList}
              //@ts-ignore
              columns={getColumns()}
              rowKey="id"
            />
          )}
          <Divider type="vertical" style={{ margin: '0 20px', height: '100%' }} />
          <div className={styles.timeInterval}>{rendertimeIntervalList()}</div>
        </div>
        {mode === 'edit' ? (
          <div className={styles.footer}>
            <Space>
              <Button onClick={onCancel}>取消</Button>
              <Button type="primary" onClick={sureSubmit}>
                确认下发
              </Button>
            </Space>
          </div>
        ) : null}
      </div>
    );
  };
  return <ConfigProvider locale={zhCN}>{renderContent()}</ConfigProvider>;
};

export default SettingParmars;
