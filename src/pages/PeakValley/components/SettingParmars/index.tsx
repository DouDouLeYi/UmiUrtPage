import React, { useState, useEffect, useRef } from 'react';
import { Spin, Divider, ConfigProvider, Space, Button, message } from 'antd';
import { EmptyRender } from '#/base/TMainBasePage';
import TableList from '../TableList';
import EditTableList from '../EditTableList';
import MessageModal from '../MessageModal';
import { MinusCircleFilled } from '@ant-design/icons';
import { PlusOutlined } from '#/utils/antdIcons';
import { timeIntervalColumns, handelColumns, RATETYPE } from './helper';
import type { settingParmarsProps } from './helper';
// @ts-ignore
import { peakValleyTimeControlApi } from '@/services/peakValley';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import _ from 'lodash';
import zhCN from 'antd/es/locale/zh_CN';
import styles from './index.less';

const SettingParmars: React.FC<settingParmarsProps> = ({
  allTimeListData: { peakValleyTimeBodyList = [], intervalTimeBodyList = [] },
  loading,
  mode,
  assetNum,
  setRefresh,
  onCloseModel,
}) => {
  const [currentIntervalList, setCurrentIntervalList] = useState(intervalTimeBodyList ?? []);
  const [currentPeakValley, setCurrentPeakValley] = useState(() => {
    if (mode === 'edit' && peakValleyTimeBodyList.length === 0) {
      return [
        {
          id: 1,
        },
      ];
    } else {
      return peakValleyTimeBodyList ?? [];
    }
  });
  const [isValidate, setIsValidate] = useState<number>(0);
  const currentPeakValleyRef = useRef([]);
  const currentIntervalListRef = useRef([]);
  useEffect(() => {
    if (mode === 'edit' && intervalTimeBodyList.length === 0) {
      setCurrentIntervalList([
        {
          timeIntervalId: 1,
          timeIntervalName: '时段表1',
          intervalTimeChildBodyList: [
            {
              id: 1,
            },
          ],
        },
      ]);
    } else {
      setCurrentIntervalList(intervalTimeBodyList);
    }
  }, [intervalTimeBodyList]);

  useEffect(() => {
    setCurrentPeakValley(currentPeakValley);
  }, [peakValleyTimeBodyList]);
  const onCancel = () => {
    onCloseModel && onCloseModel();
  };

  const sureSubmit = async () => {
    setIsValidate((n) => n + 1);

    setTimeout(() => {
      const newCurrentPeakValley: any[] = currentPeakValleyRef.current;
      const newcurrentIntervalList: any[] = currentIntervalListRef.current;
      console.log('时区表', newCurrentPeakValley);
      console.log('时刻表', newcurrentIntervalList);
      const hasassociation = _.unionBy(newCurrentPeakValley.map((item) => item.timeIntervalName)); //关联的时刻表
      const association = _.unionBy(newcurrentIntervalList.map((item) => item.timeIntervalName)); //时刻表
      if (association.length > hasassociation.length) {
        MessageModal.show(`时区表没有和时区表关联，无法完成配置下发`);
      }
      const paramList = newCurrentPeakValley.map((item) => {
        const interval = newcurrentIntervalList.filter(
          (interval) => interval.timeIntervalId === item.timeIntervalName,
        )[0];

        const newinterval = interval.intervalTimeChildBodyList.map((m) => {
          if (m.intervalTime) {
            m.intervalTime = m.intervalTime.format('X');
          }
          if (m.rateName) {
            RATETYPE.forEach((rate) => {
              if (rate.title === m.rateName) {
                m.rate = rate.value;
              }
            });
          }
          delete m.id;
          return m;
        });
        return {
          intervalTimeControlParamList: newinterval,
          intervalName: interval.timeIntervalName,
          peakValleyTime: item.peakValleyTime.format('X'),
        };
      });
      const postData = {
        assetNum: assetNum && assetNum,
        paramList,
      };
      peakValleyTimeControlApi(postData).then((res) => {
        if (res.statusCode === HttpCode.SUCCESS) {
          message.success('下发成功！');
          onCancel();
          setRefresh && setRefresh({});
        } else {
          message.error(res.message || '下发失败！');
        }
      });
    });

    // const res = await peakValleyTimeControlApi();
  };
  const addOneOneInterval = () => {
    const newId = currentIntervalList[currentIntervalList.length - 1].timeIntervalId + 1;
    setCurrentIntervalList([
      ...currentIntervalList,
      {
        timeIntervalId: newId,
        timeIntervalName: `时段表${newId}`,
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
                    currentIntervalList={currentIntervalList}
                    title={item.timeIntervalName}
                    list={item.intervalTimeChildBodyList}
                    isValidate={isValidate}
                    dataRef={currentIntervalListRef}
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
              isValidate={isValidate}
              setIsValidate={setIsValidate}
              list={currentPeakValley}
              dataRef={currentPeakValleyRef}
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
