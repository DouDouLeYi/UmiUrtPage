import React, { useState, useEffect } from 'react';
import VList from 'react-virtualized/dist/commonjs/List';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import { Spin, Empty, Select } from 'antd';
import styles from './index.less';
import moment from 'moment';
import { ImageRes } from '@/assets/img/control/index';
import { historySingleInfo } from '@/services/energyStorageHistoryData';

const { Option } = Select;

function VirtualListItem(props) {
  const { index, pageItem, averageView, listParams, handleCode } = props;
  const [pageLoading, setPageLoading] = useState(false);
  const [selectData, setSelectData] = useState('');
  const [listData, setListData] = useState([]);
  const cache = new VCellMeasurerCache({
    defaultHeight: 35,
    fixedWidth: true,
  });

  useEffect(() => {
    setSelectData(pageItem.dataList[0].code);
    setListData(pageItem.dataList[0]);
  }, [pageItem]);

  const _renderDataLiat = (vitem) => {
    return (
      <>
        <span>{vitem.time ? moment(vitem.time).format('YYYY-MM-DD HH:mm:ss') : ''}</span>
        <span>{vitem.val ? `${vitem.val}(${vitem.value})` : vitem.value}</span>
      </>
    );
  };

  const handleHistorySingleInfo = async (value, option) => {
    const params = {
      assetNums: [pageItem.assetNum],
      code: value,
      dataDimension: listParams.dataDimension,
      timeDimensionEnum: listParams.timeDimensionEnum,
      deptNum: listParams.deptNum,
      beginTime: listParams.beginTime,
      endTime: listParams.endTime,
      beginTime: listParams.beginTime,
      beginTime: listParams.beginTime,
      currentPage: 1,
      size: 10,
      total: 0,
      kind: 1,
    };
    setPageLoading(true);
    const result = await historySingleInfo(params);
    setPageLoading(false);
    let _listData = [];
    let list = result?.data ? result.data[0].dataList[0] : [];
    if (!list?.length) {
      handleCode(list, index);
      _listData = { name: option.label, list: list.list, unit: option.unit };
    }
    setListData(_listData);
  };

  const handleChage = (value, option) => {
    setSelectData(value);
    handleHistorySingleInfo(value, option);
  };

  const iconSolidSelect = () => {
    return (
      <img
        style={{
          width: 10,
          height: 7,
        }}
        src={ImageRes.icon_solid_select}
      />
    );
  };

  const handleNoData = (data) => {
    if (!data.list?.length || data.list?.length < 1) return false;
    if (data.list.length === 1 && !Object.values(data.list[0]).join('')) return false;
    return true;
  };
  return (
    <>
      <div className={styles.antRow}>
        <span className={styles.leftConten}>时间</span>
        <span className={styles.rightConten}>
          {listData.unit ? `${listData.name}(${listData.unit})` : listData.name}
        </span>
      </div>
      <Spin spinning={pageLoading}>
        <div style={{ height: '100%' }}>
          {handleNoData(listData) ? (
            <AutoSizer style={{ height: '100%' }}>
              {({ width }) => {
                return (
                  <VList
                    height={220}
                    rowCount={listData?.list?.length || 0}
                    rowHeight={35}
                    className={styles.allScroll}
                    overscanRowCount={1}
                    rowRenderer={({ style, key, parent }) => {
                      return (
                        <VCellMeasurer
                          cache={cache}
                          columnIndex={0}
                          key={key}
                          parent={parent}
                          rowIndex={index}
                        >
                          {({ measure, registerChild }) => {
                            return (
                              <div
                                className={styles.list}
                                key={key}
                                ref={registerChild}
                                onLoad={measure}
                                style={style}
                              >
                                {_renderDataLiat(listData.list[index])}
                              </div>
                            );
                          }}
                        </VCellMeasurer>
                      );
                    }}
                    width={width}
                  />
                );
              }}
            </AutoSizer>
          ) : (
            <div
              style={{
                height: `${averageView - 140}px`,
                borderLeft: '1px solid #4f5051',
                borderRight: '1px solid #4f5051',
              }}
            >
              <Empty
                imageStyle={{ height: '80px' }}
                image={ImageRes.work_empty}
                description="暂无数据"
              />
            </div>
          )}
        </div>
        <div className={styles.VirtualListItem}>
          <Select
            value={selectData}
            defaultValue={selectData}
            className={styles.listSelect}
            style={{ width: '100%', background: '#161616' }}
            dropdownClassName={`${styles.picker_dropDown}`}
            onChange={handleChage}
            suffixIcon={iconSolidSelect}
            showSearch
            filterOption={(input, option) =>
              option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
            }
            filterSort={(optionA, optionB) =>
              optionA.children.toLowerCase().localeCompare(optionB.children.toLowerCase())
            }
          >
            {pageItem?.nodeList.length
              ? pageItem.nodeList.map((_option) => (
                  <Option
                    value={_option.code}
                    key={_option.code}
                    label={_option.name}
                    unit={_option.unit}
                  >
                    {_option.unit ? `${_option.name}(${_option.unit})` : _option.name}
                  </Option>
                ))
              : null}
          </Select>
        </div>
      </Spin>
    </>
  );
}

export default VirtualListItem;
