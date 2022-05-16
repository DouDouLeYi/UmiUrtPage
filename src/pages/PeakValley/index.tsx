import React, { useState, useEffect } from 'react';
import { Button, Select, Space, message, Spin, Divider } from 'antd';
// @ts-ignore
import { getStationList, getTimeTableApi } from '@/services/peakValley';
import TableList from './components/TableList';
import { EmptyRender } from '#/base/TMainBasePage';
import type { stationListType } from './helper';
import { columns } from './components/TableList/helper';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import styles from './index.less';
const { Option } = Select;

const PeakValley: React.FC = () => {
  const [stationList, setStationList] = useState<stationListType[]>([]);
  const [selectChilren, setSelectChlidren] = useState<stationListType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [staionLoading, setStaionLoading] = useState<boolean>(false);
  const [tableData, setTableData] = useState<any[]>([]);
  const onFetchStation = async () => {
    setStaionLoading(true);
    const data = await getStationList();
    setStaionLoading(false);
    const { list } = data;
    if (data?.statusCode === HttpCode.SUCCESS) {
      setStationList(list);
      const { children = [] } = list[0];
      setSelectChlidren(children);
      if (children.length > 0) {
        getList({ id: children[0].id });
      }
    } else {
      message.error(data?.message || '请求失败');
    }
  };
  useEffect(() => {
    onFetchStation();
  }, []);

  const getList = async (parmars) => {
    const res = await getTimeTableApi(parmars);
    setLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setTableData(res.list);
    } else {
      message.error(res?.message || '请求失败');
    }
  };

  const stationChange = (val: string) => {
    const _selectStation = stationList.filter((item) => item.id === val)[0];
    setSelectChlidren(_selectStation.children);
  };
  const facilityChange = (val: string) => {
    setLoading(true);
    getList({ id: val });
  };
  const renderSelectData = [
    {
      id: 'station',
      list: stationList,
      onChange: stationChange,
      width: 180,
    },
    {
      id: 'facility',
      list: selectChilren,
      onChange: facilityChange,
      width: 150,
    },
  ];
  const renderContent = () => {
    if (loading) {
      return (
        <div className={styles.loading}>
          <Spin />
        </div>
      );
    }
    if ((tableData ?? []).length === 0) {
      return <EmptyRender isBorder={false} isDack message={'暂无数据'} />;
    }
    return (
      <div className={styles.content}>
        <div className={styles.content_parmars}>参数设定</div>
        <div className={styles.timeTable}>
          <TableList title="时区表" list={tableData} columns={columns} mode="view" />
          <Divider type="vertical" style={{ margin: '0 20px', height: '100%' }} />
        </div>
      </div>
    );
  };
  return (
    <div className={styles.container}>
      <div className={styles.title}>尖峰谷平时段配置</div>
      <div className={styles.header}>
        <Space>
          {renderSelectData.map((item) => (
            <Select
              key={item.id}
              showSearch
              loading={staionLoading}
              optionFilterProp="children"
              filterOption={(input, option) =>
                //@ts-ignore
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
              onChange={item.onChange}
              value={item.list.length > 0 ? item.list[0].id : ''}
              style={{ width: '180px' }}
            >
              {item.list.map((item) => (
                <Option value={item.id} key={item.id}>
                  {item.value}
                </Option>
              ))}
            </Select>
          ))}
        </Space>
        <Space>
          <Button style={{ color: '#18A0FB', border: '#18A0FB 1px solid' }}>操作记录</Button>
          <Button type="primary">下发指令</Button>
        </Space>
      </div>
      {renderContent()}
    </div>
  );
};

export default PeakValley;
