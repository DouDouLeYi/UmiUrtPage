import React, { forwardRef, useImperativeHandle } from 'react';
import cls from 'classnames';
import exportIcon from '@/assets/img/pVStatisticsQuery/export.png';
import { useTRState } from '#/utils/trHooks';
import { Button } from 'antd';
import Table from './Table';
import Chart from './Chart';
import { getDataStatisticsColumns, getHistoricalDataColumns } from './helper';
import Tabs from '../components/Tabs';
import styles from './index.less';

const PVPanel = forwardRef((props, ref) => {
  const { menuCode, unfold, options } = props;
  const ListRef = React.useRef(null);
  const EchartsRef = React.useRef(null);
  const [state, setState] = useTRState({
    currentTab: options?.[0],
    list: [],
    excelData: {},
    percent: 0,
    loading: false,
    errMsg: '',
  });

  const setDataList = (list = [], bool, errMsg = '') => {
    setState({
      list,
      loading: bool,
      errMsg,
    });
  };
  const setPercent = (percent = 0) => {
    setState({
      percent,
    });
  };

  const setExcelData = (obj = {}) => {
    setState({
      excelData: obj,
    });
  };

  useImperativeHandle(ref, () => {
    return {
      EchartsRef,
      ListRef,
      setDataList,
      setPercent,
    };
  });

  const getComponent = () => {
    if (state.currentTab?.value === 'list') {
      return (
        <Table
          {...props}
          key="list"
          ref={ListRef}
          percent={state.percent}
          dataList={state.list}
          errMsg={state.errMsg}
          loading={state.loading}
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
          loading={state.loading}
          errMsg={state.errMsg}
          percent={state.percent}
          dataList={state.list}
          ref={EchartsRef}
        />
      );
    }
    return null;
  };

  const onChange = (item) => {
    setState({ currentTab: item });
  };

  // 输出base64编码
  const base64 = (s) => window.btoa(unescape(encodeURIComponent(s)));

  const tableToExcel = () => {
    if (!state.list?.length) return;
    // 列标题
    let str = '<tr>';
    state.excelData?.columns?.forEach((c) => {
      str += `<td>${c?.title}</td>`;
    });
    str += '</tr>';
    // 循环遍历，每行加入tr标签，每个单元格加td标签
    state.excelData?.list?.forEach((l) => {
      str += '<tr>';
      state.excelData?.columns?.forEach((c) => {
        str += `<td>${l?.[c?.dataIndex] || ''}</td>`;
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
    window.location.href = uri + base64(template);
  };

  const ExportButton = () => (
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
    <div className={cls(styles.container, unfold ? styles.unfold : styles.fold)}>
      <Header />
      {getComponent()}
    </div>
  );
});

export default PVPanel;
