import React, { useState, useEffect } from 'react';
import { Button, Select, Space, message, Spin, Divider } from 'antd';
import SettingParmars from './components/SettingParmars';
import InstructionsModal from './components/InstructionsModal';
import type { stationListType, facilityType } from './helper';
import type { peakValleyTimeBodyListType } from './components/SettingParmars/helper';
// @ts-ignore
import { getStationList, getTimeTableApi } from '@/services/peakValley';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import styles from './index.less';

const { Option } = Select;

const PeakValley: React.FC = () => {
  const [stationList, setStationList] = useState<stationListType[]>([]);
  const [selectChilren, setSelectChlidren] = useState<facilityType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [staionLoading, setStaionLoading] = useState<boolean>(false);
  const [assetNum, setAssetNum] = useState<string>();
  const [refresh, setRefresh] = useState<object>({});
  const [allTimeListData, setAllTimeListData] = useState<{
    peakValleyTimeBodyList: peakValleyTimeBodyListType[];
    intervalTimeBodyList: any[];
  }>({ peakValleyTimeBodyList: [], intervalTimeBodyList: [] });
  useEffect(() => {
    onFetchStation();
  }, []);
  const onFetchStation = async () => {
    try {
      setStaionLoading(true);
      setLoading(true);
      const { dataList = [], statusCode, message } = await getStationList();
      setStaionLoading(false);
      if (statusCode === HttpCode.SUCCESS) {
        setStationList(dataList);
        const { assetList = [] } = dataList[0];
        setSelectChlidren(assetList);
        if (assetList.length > 0) {
          setAssetNum(assetList[0].assetNum);
          getList(assetList[0].assetNum);
        } else {
          setLoading(false);
        }
      } else {
        message.error(message || '请求失败');
      }
    } catch (error) {
      message.error('请求失败');
      setStaionLoading(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    getList(assetNum);
  }, [refresh]);

  const getList = async (parmars) => {
    const { data, message, statusCode } = await getTimeTableApi(parmars);
    setLoading(false);
    if (statusCode === HttpCode.SUCCESS) {
      if (data) {
        setAllTimeListData(data);
      } else {
        setAllTimeListData({ peakValleyTimeBodyList: [], intervalTimeBodyList: [] });
      }
    } else {
      message.error(message || '请求失败');
    }
  };
  const stationChange = (val: string) => {
    setLoading(true);
    const { assetList = [] } = stationList.filter((item) => item.deptNum === val)[0];
    if (assetList.length > 0) {
      setAssetNum(assetList[0].assetNum);
      getList(assetList[0].assetNum);
    } else {
      setAssetNum('');
      setLoading(false);
      setAllTimeListData({ peakValleyTimeBodyList: [], intervalTimeBodyList: [] });
    }
    setSelectChlidren(assetList);
  };
  const facilityChange = (val: string) => {
    setAssetNum(val);
    setLoading(true);
    getList(val);
  };
  const buttonDisabled = (): boolean | undefined => {
    if (loading) return true;
    if (selectChilren.length === 0) {
      return true;
    }
    return false;
  };
  const renderSelectData = [
    {
      id: 'station',
      list: stationList,
      value: 'deptNum',
      label: 'deptName',
      defaultValue: stationList.length > 0 ? stationList[0].deptNum : '',
      disabled: stationList.length > 0 ? false : true,
      onChange: stationChange,
      width: 180,
    },
    {
      id: 'facility',
      list: selectChilren,
      value: 'assetNum',
      label: 'assetName',
      defaultValue: selectChilren.length > 0 ? selectChilren[0].assetNum : '',
      disabled: selectChilren.length > 0 ? false : true,
      onChange: facilityChange,
      width: 150,
    },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.title}>尖峰谷平时段配置</div>
      <div className={styles.header}>
        <Space>
          {renderSelectData.map((item) => (
            <Select
              key={item.defaultValue}
              showSearch
              disabled={item.disabled && item.disabled}
              loading={staionLoading}
              optionFilterProp="children"
              showArrow={true}
              suffixIcon={<i className={`${styles.select_icon}`} />}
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
        <Space>
          {/* <Button style={{ color: '#18A0FB', border: '#18A0FB 1px solid' }}>操作记录</Button> */}
          <Button
            type="primary"
            style={
              buttonDisabled()
                ? {
                    color: '#6C717A',
                    border: '#6C717A 1px solid',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '5px',
                  }
                : { borderRadius: '5px', backgroundColor: '#18A0FB' }
            }
            disabled={buttonDisabled()}
            onClick={() => {
              InstructionsModal.show({
                loading,
                allTimeListData,
                mode: 'edit',
                assetNum,
                setRefresh,
              });
            }}
          >
            下发指令
          </Button>
        </Space>
      </div>
      <SettingParmars loading={loading} allTimeListData={allTimeListData} mode="view" />
    </div>
  );
};

export default PeakValley;
