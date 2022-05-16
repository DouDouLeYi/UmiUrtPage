import React, { useState, useEffect } from 'react';
import { Select, Space } from 'antd';
// @ts-ignore
import { getStationList } from '@/services/peakValley';
import type { stationListType } from './helper';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import styles from './index.less';
const { Option } = Select;

const PeakValley: React.FC = () => {
  const [stationList, setStationList] = useState<stationListType[]>([]);
  const [selectChilren, setSelectChlidren] = useState<stationListType[]>([]);
  const onFetchStation = async () => {
    const data = await getStationList();
    if (data?.statusCode === HttpCode.SUCCESS) {
      setStationList(data.list);
      setSelectChlidren(data.list[0].children);
    } else {
      setStationList([]);
    }
  };
  useEffect(() => {
    onFetchStation();
  }, []);
  const stationChange = (val: string) => {
    const _selectStation = stationList.filter((item) => item.id === val)[0];
    setSelectChlidren(_selectStation.children);
  };
  return (
    <div className={styles.container}>
      <div className={styles.title}>尖峰谷平时段配置</div>
      <div className={styles.header}>
        <Space>
          <Select
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              //@ts-ignore
              option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
            }
            onChange={stationChange}
            //defaultValue={stationList[0].id ?? ''}
            style={{ width: '180px' }}
          >
            {stationList.map((item) => (
              <Option value={item.id} key={item.id}>
                {item.value}
              </Option>
            ))}
          </Select>
          <Select
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              //@ts-ignore
              option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
            }
            //defaultValue={selectChilren[0].id ?? ''}
            style={{ width: '150px' }}
          >
            {selectChilren.map((item) => (
              <Option value={item.id} key={item.id}>
                {item.value}
              </Option>
            ))}
          </Select>
        </Space>
      </div>
    </div>
  );
};

export default PeakValley;
