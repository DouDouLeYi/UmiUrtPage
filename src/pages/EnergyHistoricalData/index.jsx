import React, { useRef, useState } from 'react';
import styles from './index.less';
import { Spin } from 'antd';
import DataDimension from './components/DataDimension'; //数据维度、列表  组件
import { DIMENSION_DATA, LIST_TYPE } from './components/DataDimension/helper';
import ToolbarWrap from './components/ToolbarWrap'; // 筛选组件
import VirtualList from './components/VirtualList'; // 虚拟列表
import EChartsVList from './components/EChartsVList'; // ECharts虚拟列表
import { historyExport, getHistoryDataInfo } from '@/services/energyStorageHistoryData';
import { downloadHandle } from '#/utils/utils';
import pLoading from '#/components/PLoading';
import Message from '#/components/Message';
import { useUpdateEffect } from 'ahooks';
import { HttpCode } from '#/utils/contacts';
import { intervalUpdata } from '@/services';

const containerStyle = { background: '#3a3a3a' };
const messageStyle = { color: '#fff' };

function EnergyHistoricalData() {
  const toolbarWrapRef = useRef();

  const [listType, setListType] = useState(LIST_TYPE.default);
  const [listParams, setListParams] = useState({});
  const [codeList, setCodeList] = useState([]);
  const [virtualList, setVirtualList] = useState([]);
  const [eChartsList, setEChartsList] = useState([]);
  const [pageLoading, setPageLoading] = useState(false);

  const handleListType = value => {
    setListType(value);
  };

  setInterval(async () => {
    await intervalUpdata();
  }, 1000 * 60 * 2);

  useUpdateEffect(() => {
    switch (listType) {
      case 'list':
        setEChartsList([]);
        break;
      case 'trend':
        setVirtualList([]);
        break;
    }
    toolbarWrapRef.current && toolbarWrapRef.current.handleChangeVlaue();
  }, [listType]);
  /**
   * 下载
   */
  const _download = async () => {
    const params = {
      dataDimension: 'ASSET',
      timeDimensionEnum: 'actual',
      ...listParams,
    };
    const requestParam = codeList.map((item, index) => {
      return {
        code: item,
        ...params,
        assetNums: [params.assetNums[index]],
      };
    });
    pLoading.show('下载中...', containerStyle, messageStyle);
    try {
      let result = await historyExport(requestParam);
      pLoading.dismiss();
      if (result.data && result.data instanceof Blob) {
        const realFileName = result.response.headers
          .get('content-disposition')
          .split('filename=')[1];
        downloadHandle(result.data, decodeURI(realFileName));
      } else {
        Message.error('下载失败');
      }
    } catch (err) {
      pLoading.dismiss();
      Message.error('下载失败');
    }
  };

  const handleCode = (arr, index) => {
    let codeArr = [];
    if (index || index === 0) {
      codeList[index] = arr.code;
      setCodeList(codeList);
    } else {
      codeArr = arr?.length
        ? arr.map(item => {
            return item.dataList[0].code;
          })
        : [];
      setCodeList(codeArr);
    }
  };

  const handleHistoryData = async (params = listParams) => {
    setPageLoading(true);
    let result = await getHistoryDataInfo(params);
    setPageLoading(false);
    if (result && result.statusCode === HttpCode.SUCCESS) {
      if (params.kind === 1) {
        setVirtualList([...(result?.data || [])] || []);
        handleCode([...(result?.data || [])] || []);
      } else {
        setEChartsList([...(result?.data || [])] || []);
      }
    }
  };

  const handeleOnSeach = (params = listParams) => {
    const data = { ...params };
    const rangePicker = data.rangePicker ? data.rangePicker : [];
    if (rangePicker?.length) {
      data.beginTime = data.rangePicker[0].format('x');
      data.endTime = data.rangePicker[1].format('x');
    }
    delete data.rangePicker;
    delete data.deptName;
    setListParams(data);
    const param = {
      dataDimension: 'ASSET',
      timeDimensionEnum: 'actual',
      currentPage: 1,
      size: 10,
      total: 0,
      ...data,
    };
    switch (listType) {
      case 'list':
        handleHistoryData(Object.assign(param, { kind: 1 }));
        break;
      case 'trend':
        handleHistoryData(Object.assign(param, { kind: 2 }));
        break;
      default:
        break;
    }
  };

  return (
    <div className={styles.EnergyHistorical}>
      <div className={styles.wrap}>
        <h2 className={styles.title}>历史数据查询</h2>
        <div className={styles.content}>
          <div className={styles.headerLeft}>
            <div className={styles.message}>数据维度：</div>
            <DataDimension onChange={handleListType} data={DIMENSION_DATA} />
          </div>
          <div className={styles.headerRight}>
            <DataDimension onChange={handleListType} data={LIST_TYPE} />
          </div>
        </div>
        <div className={styles.content}>
          <div className={styles.headerLeft}>
            <div className={styles.message}>筛选：</div>
            <ToolbarWrap handeleOnSeach={handeleOnSeach} ref={toolbarWrapRef} listType={listType} />
          </div>
          {listType === 'list' ? (
            <div className={styles.headerRight}>
              <a
                style={{
                  width: 80,
                  borderRadius: '5px',
                  border: '1px solid #434343',
                  textAlign: 'center',
                  lineHeight: '32px',
                  height: '32px',
                  color: '#fff',
                  display: 'inline-block',
                }}
                onClick={_download}
              >
                下载
              </a>
            </div>
          ) : null}
        </div>
      </div>
      <div className={styles.listContent}>
        <Spin spinning={pageLoading}>
          {listType === 'list' ? (
            <VirtualList list={virtualList} handleCode={handleCode} listParams={listParams} />
          ) : (
            <EChartsVList list={eChartsList} />
          )}
        </Spin>
      </div>
    </div>
  );
}

export default EnergyHistoricalData;
