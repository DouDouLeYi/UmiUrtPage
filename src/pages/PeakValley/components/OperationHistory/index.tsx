import React, { useState, useEffect } from 'react';
import { Select, Space, Empty, Timeline, Spin, message } from 'antd';
// @ts-ignore
import { CaretDownOutlined, UpSquareOutlined, DownSquareOutlined } from '#/utils/antdIcons';
// @ts-ignore
import {
  getTimeTableApi,
  getRecordHistoryApi,
  getOneRecordHistoryApi,
} from '@/services/peakValley';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import TableList from '../TableList';
import type { operationHistoryType, TimeLineDataType } from './helper';
import type { peakValleyTimeBodyListType } from '../SettingParmars/helper';
import { timeIntervalColumns, handelColumns } from '../SettingParmars/helper';
import moment from 'moment';
import emptySvg from '@/assets/empty.svg';
import styles from './index.less';

const { Option } = Select;

const OperationHistory: React.FC<operationHistoryType> = ({
  stationCode,
  assetNum,
  stationList,
  allTimeListData,
  selectChilren,
}) => {
  const [loading, setLoading] = useState(false);
  const [currentAssetNum, setCurrentAssetNum] = useState<string>(assetNum);
  const [assetNumList, setAssetNumList] = useState<any[]>(selectChilren);
  const [timeLineList, setTimeLineList] = useState<TimeLineDataType[]>([]);
  const [checkTime, setCheckTime] = useState<string>('');
  const [checkRecordId, setCheckRecordId] = useState<number | string>();
  const [recordLoading, setRecordLoading] = useState<boolean>(false);
  const [totalLoading, setTotalLoading] = useState<boolean>(false);
  const [currentAllTimeListData, setCurrentAllTimeListData] = useState<{
    peakValleyTimeBodyList: peakValleyTimeBodyListType[];
    intervalTimeBodyList: any[];
  }>(allTimeListData);
  useEffect(() => {
    getRecordHistory(currentAssetNum);
  }, []);

  const getRecordHistory = async (code) => {
    setRecordLoading(true);
    const data = await getRecordHistoryApi(code);
    setRecordLoading(false);
    const { dataList = [] } = data;
    if (data.statusCode === HttpCode.SUCCESS) {
      if (Array.isArray(dataList) && dataList.length > 0) {
        const newData = dataList.map((item, index) => {
          if (index === 0) {
            item.isShow = true;
          } else {
            item.isShow = false;
          }
          return item;
        });
        setTimeLineList(newData);
        setCheckTime(newData[0].time);
        setCheckRecordId(newData[0].recordList[0].issueRecordId);
      } else {
        setTimeLineList([]);
        setCheckTime('');
        setCheckRecordId('');
      }
    } else {
      setTimeLineList([]);
      setCheckTime('');
      setCheckRecordId('');
      message.error(data.message || '请求失败');
    }
  };
  const getOneRecordHistory = async (issueRecordId) => {
    setLoading(true);
    const { data, message, statusCode } = await getOneRecordHistoryApi(issueRecordId);
    if (statusCode === HttpCode.SUCCESS) {
      if (data) {
        setCurrentAllTimeListData(data);
      } else {
        setCurrentAllTimeListData({ peakValleyTimeBodyList: [], intervalTimeBodyList: [] });
      }
      setLoading(false);
    } else {
      setLoading(false);
      message.error(message || '请求失败');
    }
  };
  const stationChange = (val: string) => {
    setTotalLoading(true);
    const { assetList = [] } = stationList.filter((item) => item.deptNum === val)[0];
    if (assetList.length > 0) {
      setCurrentAssetNum(assetList[0].assetNum);
      getList(assetList[0].assetNum);
      getRecordHistory(assetList[0].assetNum);
    } else {
      setCurrentAssetNum('');
      setTotalLoading(false);
      setTimeLineList([]);
      setCurrentAllTimeListData({ peakValleyTimeBodyList: [], intervalTimeBodyList: [] });
    }
    setAssetNumList(assetList);
  };
  const facilityChange = (val: string) => {
    setCurrentAssetNum(val);
    getList(val);
    getRecordHistory(val);
  };
  const getList = async (parmars) => {
    setTotalLoading(true);
    const { data, message, statusCode } = await getTimeTableApi(parmars);
    if (statusCode === HttpCode.SUCCESS) {
      if (data) {
        setCurrentAllTimeListData(data);
      } else {
        setCurrentAllTimeListData({ peakValleyTimeBodyList: [], intervalTimeBodyList: [] });
      }
      setTotalLoading(false);
    } else {
      message.error(message || '请求失败');
      setTotalLoading(false);
    }
  };
  const getColumns = () => {
    const _newOptions = currentAllTimeListData.intervalTimeBodyList.map((item) => ({
      title: item.timeIntervalName as string,
      value: item.timeIntervalName as string,
    }));
    return handelColumns(_newOptions);
  };
  const handleIsShow = (time) => {
    const newData = timeLineList.map((item) => {
      if (item.time === time) {
        item.isShow = !item.isShow;
      }
      return item;
    });
    setTimeLineList(newData);
  };
  const checkOneRecord = (checkTime: string, issueRecordId: number | string) => {
    setCheckTime(checkTime);
    setCheckRecordId(issueRecordId);
    getOneRecordHistory(issueRecordId);
  };
  const renderSelectData = [
    {
      id: 'station',
      list: stationList,
      value: 'deptNum',
      label: 'deptName',
      defaultValue: stationCode,
      disabled: stationList.length > 0 ? false : true,
      onChange: stationChange,
      width: 180,
    },
    {
      id: 'facility',
      list: assetNumList,
      value: 'assetNum',
      label: 'assetName',
      defaultValue: currentAssetNum,
      disabled: assetNumList.length > 0 ? false : true,
      onChange: facilityChange,
      width: 150,
    },
  ];
  const renderTimeLineItem = () => {
    if (recordLoading) {
      return (
        <div className={styles.loading}>
          <Spin />
        </div>
      );
    }
    if (timeLineList.length === 0) {
      return (
        <div className={styles.nodata}>
          <Empty description={'暂无数据'} image={emptySvg} />
        </div>
      );
    }
    return (
      <Timeline>
        {timeLineList.length > 0 &&
          timeLineList.map((item, index) => {
            return (
              <Timeline.Item
                key={item.time}
                dot={
                  index === 0 ? (
                    <div className={styles.dotContainer}>
                      <div className={styles.dot}>{null}</div>
                    </div>
                  ) : null
                }
              >
                <div className={styles.timeLine_item}>
                  <div className={styles.timeLine_item_heade}>
                    <span style={{ color: '#ffffff', fontWeight: '600' }}>
                      {item.time && item.time}
                    </span>
                    {item.isShow === true ? (
                      <span
                        style={{ marginLeft: '12px', cursor: 'pointer' }}
                        onClick={() => handleIsShow(item.time)}
                      >
                        <span>
                          <UpSquareOutlined style={{ fontSize: '12px', color: '#ACB1C1' }} />
                          <span style={{ marginLeft: '5px', color: '#9DA0A6' }}>收起</span>
                          <span style={{ marginLeft: '3px', color: '#9DA0A6' }}>
                            ({item.recordList.length})
                          </span>
                        </span>
                      </span>
                    ) : (
                      <span
                        style={{ marginLeft: '12px', cursor: 'pointer' }}
                        onClick={() => handleIsShow(item.time)}
                      >
                        <DownSquareOutlined style={{ fontSize: '12px' }} />
                        <span>
                          <span style={{ marginLeft: '5px', color: '#9DA0A6' }}>展开</span>
                          <span style={{ marginLeft: '3px', color: '#9DA0A6' }}>
                            ({item.recordList.length})
                          </span>
                        </span>
                      </span>
                    )}
                  </div>
                  {item.isShow === true ? (
                    <div>
                      {item.recordList.length > 0 &&
                        item.recordList.map((m) => (
                          <div
                            className={`${styles.oneRecord} ${
                              checkTime === item.time &&
                              checkRecordId === m.issueRecordId &&
                              styles.checkOne
                            }`}
                            key={m.issueRecordId}
                            onClick={() => checkOneRecord(item.time, m.issueRecordId)}
                          >
                            <div className={styles.oneRecord_name}>{m.userName}</div>
                            <div>
                              <span className={styles.oneRecord_recordTime}>
                                {moment(m.issueTime).format('HH:mm:ss')}
                              </span>
                              <span className={styles.oneRecord_play}>下发指令</span>
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : null}
                </div>
              </Timeline.Item>
            );
          })}
      </Timeline>
    );
  };
  const renderParmars = () => {
    if (loading) {
      return (
        <div className={styles.loading}>
          <Spin />
        </div>
      );
    }
    if (
      currentAllTimeListData.peakValleyTimeBodyList.length === 0 ||
      currentAllTimeListData.intervalTimeBodyList.length === 0
    ) {
      return (
        <div className={styles.nodata}>
          <Empty description={'暂无数据'} image={emptySvg} />
        </div>
      );
    }
    return (
      <div className={styles.timeTable}>
        <TableList
          title="时区表"
          list={currentAllTimeListData.peakValleyTimeBodyList}
          //@ts-ignore
          columns={getColumns()}
          rowKey="id"
        />
        <div
          style={{
            margin: '0 20px 0 5px',
            height: '100%',
            width: '1px',
            borderRight: '1px solid #4F4F4F',
          }}
        >
          {null}
        </div>
        <div className={styles.timeintervalContanier}>
          {currentAllTimeListData.intervalTimeBodyList.length > 0 &&
            currentAllTimeListData.intervalTimeBodyList.map((item) => (
              <div key={item.timeIntervalId}>
                <TableList
                  rowKey={item.timeIntervalId}
                  title={item.timeIntervalName}
                  list={item.intervalTimeChildBodyList}
                  //@ts-ignore
                  columns={timeIntervalColumns}
                />
              </div>
            ))}
        </div>
      </div>
    );
  };
  return (
    <div className={styles.historyContainer}>
      <div className={styles.header}>
        <Space>
          {renderSelectData.map((item) => (
            <Select
              key={item.defaultValue}
              showSearch
              disabled={item.disabled && item.disabled}
              optionFilterProp="children"
              showArrow={true}
              suffixIcon={<CaretDownOutlined style={{ pointerEvents: 'none', color: '#ffffff' }} />}
              filterOption={(input, option) =>
                //@ts-ignore
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
              defaultValue={item.defaultValue}
              onChange={item.onChange}
              style={{ width: '180px' }}
              dropdownClassName={styles.select_container}
            >
              {item.list.map((e) => (
                <Option value={e[item.value]} key={e[item.value]}>
                  {e[item.label]}
                </Option>
              ))}
            </Select>
          ))}
        </Space>
      </div>
      {totalLoading ? (
        <div className={styles.loading}>
          <Spin />
        </div>
      ) : (
        <div className={styles.content}>
          <div className={styles.timeTableContainer}>
            <div className={styles.content_parmars}>参数设定</div>
            {renderParmars()}
          </div>
          <div className={styles.history}>
            <div className={styles.history_title}>操作记录</div>
            <div className={styles.history_timeline}>{renderTimeLineItem()}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OperationHistory;
