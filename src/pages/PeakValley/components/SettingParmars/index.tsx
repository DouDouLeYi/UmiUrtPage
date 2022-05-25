import React, { useState } from 'react';
import { Spin, ConfigProvider, Empty, Divider } from 'antd';
import TableList from '../TableList';
import FormTableList from '../FormTableList';
import { timeIntervalColumns, handelColumns } from './helper';
import type { settingParmarsProps } from './helper';
import _ from 'lodash';
import zhCN from 'antd/es/locale/zh_CN';
import emptySvg from '@/assets/empty.svg';
import styles from './index.less';

const SettingParmars: React.FC<settingParmarsProps> = ({
  allTimeListData: { peakValleyTimeBodyList = [], intervalTimeBodyList = [] },
  loading,
  mode,
  assetNum = '',
  setRefresh,
  onCloseModel,
  canCelOk,
}) => {
  const [editTotalList] = useState(() => {
    const obj = {};
    if (peakValleyTimeBodyList.length === 0) {
      obj['时区表'] = [
        {
          id: 1,
        },
      ];
    } else {
      obj['时区表'] = peakValleyTimeBodyList;
    }
    if (intervalTimeBodyList.length > 0) {
      intervalTimeBodyList.forEach((item) => {
        obj[item.timeIntervalName] = item.intervalTimeChildBodyList;
      });
    } else {
      obj['时段表1'] = [{ id: 1 }];
    }
    return obj;
  });
  const onCancel = () => {
    onCloseModel && onCloseModel();
  };
  const getColumns = () => {
    const _newOptions = intervalTimeBodyList.map((item) => ({
      title: item.timeIntervalName as string,
      value: item.timeIntervalName as string,
    }));
    return handelColumns(_newOptions);
  };
  const renderContent = () => {
    if (loading) {
      return (
        <div className={styles.loading}>
          <Spin />
        </div>
      );
    }
    return (
      <div className={styles.content}>
        <div className={styles.content_parmars}>参数设定</div>
        {(peakValleyTimeBodyList.length === 0 || intervalTimeBodyList.length === 0) &&
        mode === 'view' ? (
          <div className={styles.nodata}>
            <Empty description={'暂无数据'} image={emptySvg} />
          </div>
        ) : (
          <div className={styles.timeTable}>
            {mode === 'edit' ? (
              <FormTableList
                editTotalList={editTotalList}
                onCancel={onCancel}
                assetNum={assetNum}
                setRefresh={setRefresh}
                canCelOk={canCelOk}
              />
            ) : (
              <>
                <TableList
                  title="时区表"
                  list={peakValleyTimeBodyList}
                  //@ts-ignore
                  columns={getColumns()}
                  rowKey="id"
                />
                {/* <div
                  style={{
                    margin: '0 20px 0 5px',
                    height: '100%',
                    width: '1px',
                    backgroundColor: '#4F4F4F',
                  }}
                >
                  {null}
                </div> */}
                <Divider style={{ margin: '0 20px 0 5px' }} type="vertical" />
                <div className={styles.timeintervalContanier}>
                  {intervalTimeBodyList.length > 0 &&
                    intervalTimeBodyList.map((item) => (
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
              </>
            )}
          </div>
        )}
      </div>
    );
  };
  return <ConfigProvider locale={zhCN}>{renderContent()}</ConfigProvider>;
};

export default SettingParmars;
