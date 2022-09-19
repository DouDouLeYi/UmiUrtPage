import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import cls from 'classnames';
import exportIcon from '@/assets/img/pVStatisticsQuery/export.png';
import { useTRState, useStaticState } from '#/utils/trHooks';
import { getTableData } from '@/services/pVStatisticsQuery';
import { Button } from 'antd';
import Table from './Table';
import Chart from './Chart';
import { getDataStatisticsColumns, getHistoricalDataColumns } from './helper';
import { s12 } from '@topology/core';
import { HttpCode } from '#/utils/contacts';
import Tabs from '../components/Tabs';
import styles from './index.less';
import { mqttCentre } from '#/utils/mqttCentre';
import moment from 'moment';

const PVPanel = forwardRef((props, ref) => {
  const { menuCode, unfold, options, filterObj = {}, onChangeQueryLoading } = props;
  const [state, setState] = useTRState({
    currentTab: options?.[0],
    errorMessage: '',
    excelData: {},
    flagNumber: 0,
  });
  const staticState = useStaticState({
    prefix: 'PVStatisticsListData',
    dataList: [],
    dataCount: 0,
  });
  const exportExcel = useRef(null);
  React.useEffect(() => {
    onFetchData();
  }, [filterObj]);
  const onFetchData = async () => {
    const aKeys = Object.keys(filterObj.deviceFilter ?? {});
    if (aKeys.length === 0) return;
    onChangeQueryLoading && onChangeQueryLoading(true);
    mqttCentre.unsubscribe(staticState.prefix);
    const params = {
      deviceNum: filterObj?.deviceFilter[aKeys[0]]?.selectedKeys || [],
      label: Object.keys(filterObj?.deviceFilter[aKeys[0]]?.selectedPointKeysPointObj || {}),
      startTime: filterObj?.startTime.valueOf(),
      endTime: filterObj?.endTime.valueOf(),
      topic: s12(),
    };
    mqttCentre.subscribe(staticState.prefix, params.topic, onHandleMqttData);
    staticState.dataList = [];
    staticState.dataCount = 0;
    const res = await getTableData(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      staticState.dataCount = res?.count ?? 0;
      if (staticState.dataCount === 0) {
        mqttCentre.unsubscribe(staticState.prefix);
        onChangeQueryLoading && onChangeQueryLoading(false);
      }
      setState({
        errorMessage: '',
        flagNumber: 0,
      });
    } else {
      setState({
        errorMessage: res?.message ?? '获取数据失败',
      });
      mqttCentre.unsubscribe(staticState.prefix);
      onChangeQueryLoading && onChangeQueryLoading(false);
    }
  };
  const onHandleMqttData = (res = []) => {
    staticState.dataList = [
      ...staticState.dataList,
      ...res.map((r) => {
        return { ...r, value: String(Math.floor(r?.value * 100000) / 100000) };
      }),
    ];
    setState({
      flagNumber: state.flagNumber + 1,
    });
  };

  const setExcelData = (obj = {}) => {
    setState({
      excelData: obj,
    });
  };
  const onEnd = (mes = '') => {
    mqttCentre.unsubscribe(staticState.prefix);
    setState({ errorMessage: mes });
    onChangeQueryLoading && onChangeQueryLoading(false);
  };

  const getComponent = () => {
    if (state.currentTab?.value === 'list') {
      return (
        <Table
          {...props}
          key="list"
          errorMessage={state.errorMessage}
          dataList={staticState.dataList}
          onEnd={onEnd}
          dataCount={staticState.dataCount}
          columns={
            menuCode === 'PVDataStatisticsQuery'
              ? getDataStatisticsColumns()
              : getHistoricalDataColumns()
          }
          setExcelData={setExcelData}
          summary={menuCode === 'PVDataStatisticsQuery'}
        />
      );
    } else if (state.currentTab?.value === 'curve') {
      return (
        <Chart
          key="curve"
          {...props}
          onEnd={onEnd}
          dataCount={staticState.dataCount}
          errorMessage={state.errorMessage}
          dataList={staticState.dataList}
        />
      );
    }
    return null;
  };

  const onChange = (item) => {
    if (props.loading) return;
    setState({ currentTab: item });
  };

  // 输出base64编码
  const base64 = (s) => window.btoa(unescape(encodeURIComponent(s)));

  const tableToExcel = () => {
    if (props.loading) return;
    if (!staticState.dataList?.length) return;
    let newDataObj = {};
    staticState.dataList?.forEach((d) => {
      const timeStr = moment(d?.time).format('YYYY.MM.DD HH:mm:ss');
      if (newDataObj[timeStr]) {
        newDataObj[timeStr][`${d?.assetNum || ''}${d?.label || ''}`] = d?.value || 0;
      } else {
        newDataObj[timeStr] = {
          ...d,
          [`${d?.assetNum || ''}${d?.label || ''}`]: d?.value || 0,
          timeStr,
        };
      }
    });
    let newDataList = Object.values(newDataObj || {})
      ?.sort((a, b) => a.time - b.time)
      ?.map((n, ind) => {
        n.ind = ind + 1;
        return n;
      });
    // 列标题
    let str = '<tr>';
    state.excelData?.columns?.forEach((c) => {
      str += `<td style="text-align: right">${c?.title || '-'}</td>`;
    });
    str += '</tr>';
    // 循环遍历，每行加入tr标签，每个单元格加td标签
    newDataList?.forEach((l) => {
      str += '<tr>';
      state.excelData?.columns?.forEach((c) => {
        str += `<td style="text-align: right">${l?.[c?.dataIndex] || '-'}</td>`;
      });
      str += '</tr>';
    });
    // Worksheet名
    const worksheet = 'Sheet1';
    const uri = 'data:application/vnd.ms-excel;base64,';

    // 下载的表格模板数据
    const template = `<html xmlns:o="urn:schemas-microsoft-com:office:office"
        xmlns:x="urn:schemas-microsoft-com:office:excel"
        xmlns="http://www.w3.org/TR/REC-html40">
        <head><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>
        <x:Name>${worksheet}</x:Name>
        <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet>
        </x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
        </head><body><table>${str}</table></body></html>`;
    // 下载模板
    const nowDay = moment().toObject();
    const time = `${nowDay?.years}-${nowDay?.months}-${nowDay?.date} ${nowDay?.hours}-${nowDay?.minutes}-${nowDay?.seconds}`;
    const fileName = `数据查询-${time}`;
    exportExcel.current.href = uri + base64(template);
    exportExcel.current.download = fileName;
    exportExcel.current.click();
  };

  const ExportButton = () => (
    <React.Fragment>
      <Button
        type="link"
        className={styles.exportButton}
        onClick={tableToExcel}
        icon={
          <img
            style={{ marginRight: 8, verticalAlign: 'baseline' }}
            src={exportIcon}
            width={12}
            height={12}
          />
        }
      >
        导出
      </Button>
      <a ref={exportExcel} style={{ display: 'none' }} />
    </React.Fragment>
  );

  const Header = () => {
    if (options?.length > 1) {
      return (
        <div className={styles.rightHeader}>
          <Tabs
            options={options}
            style={{ width: 315 }}
            currentTab={state.currentTab}
            onChange={onChange}
          />
          {state?.currentTab?.isExport ? <ExportButton /> : null}
        </div>
      );
    }
    return null;
  };

  return (
    <div
      className={cls(styles.container, unfold ? styles.unfold : styles.fold)}
      id={'PVStatisticsEcharts'}
    >
      <Header />
      {getComponent()}
    </div>
  );
});

export default PVPanel;
