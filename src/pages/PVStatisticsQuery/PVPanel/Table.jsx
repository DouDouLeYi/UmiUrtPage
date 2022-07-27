import { Table, Typography } from 'antd';
import { forwardRef, useEffect, useImperativeHandle } from 'react';
import { useTRState } from '#/utils/trHooks';
import Placeholder from './Placeholder';
import styles from './index.less';
import moment from 'moment';
import { Progress } from 'antd';

const TableList = forwardRef((props, ref) => {
  const {
    columns,
    summary,
    dataList = [],
    filterObj = {},
    percent = 0,
    loading,
    errMsg = '',
  } = props;
  const [state, setState] = useTRState({
    loading: false,
    dataList: [],
    errorMessage: '',
    columns: [],
    percent: 0,
  });

  useEffect(() => {
    if (!dataList?.length && _.isEqual(dataList, state.dataList)) return;
    let newColumns = {},
      filterSlide = Object.values(filterObj?.deviceFilter || {})[0];
    let newDataList = dataList?.map((d, i) => {
      let titleName = `${filterSlide?.selectedKeysPointObj?.[d?.assetNum]}-${
          filterSlide?.selectedPointKeysPointObj?.[d?.label]
        }`,
        titleKey = `${d?.assetNum}${d?.label}`;
      newColumns[titleName] = {
        title: titleName,
        dataIndex: titleKey,
        key: titleKey,
        width: 120,
      };
      return {
        ...d,
        ind: i + 1,
        [`${d?.assetNum || ''}${d?.label || ''}`]: d?.value || 0,
        timeStr: moment(d?.time).format('YYYY.MM.DD HH:mm:ss'),
      };
    });

    const newColumnsList = [].concat(columns, Object.values(newColumns || {}));
    props?.setExcelData?.({ list: newDataList, columns: newColumnsList });
    setState({
      dataList: newDataList,
      columns: newColumnsList,
    });
  }, [dataList]);

  useEffect(() => {
    setState({
      percent: percent,
    });
  }, [percent]);
  useEffect(() => {
    setState({
      loading: loading,
    });
  }, [loading]);
  useEffect(() => {
    setState({
      errorMessage: errMsg,
    });
  }, [errMsg]);

  const setLoading = async (bool, msg = '') => {
    setState({
      errorMessage: msg,
      loading: bool,
    });
  };

  const setPercent = (num = 0) => {
    setState({
      percent: num,
    });
  };

  useImperativeHandle(ref, () => {
    return {
      setLoading,
      setPercent,
    };
  });

  if (state.loading)
    return (
      <div className={styles.loadingcon}>
        <Progress width={78} type="circle" strokeColor="#18A0FB" percent={state.percent} />
        <span>数据加载中...</span>
      </div>
    );
  if (!state.dataList.length || state.errorMessage)
    return (
      <Placeholder
        errMsg={state.errorMessage}
        isShowTips={Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeys?.length}
      />
    );

  return (
    <div className={styles.container_com}>
      <Table
        className={styles.datatable}
        columns={state.columns}
        dataSource={state.dataList}
        scroll={{ x: 'max-content', y: document.documentElement.clientHeight - 306 }}
        scrollToFirstRowOnChange={true}
        pagination={{
          defaultPageSize: 20,
        }}
        summary={
          summary &&
          ((pageData) => {
            let totalBorrow = 0;
            let totalRepayment = 0;

            pageData.forEach(({ borrow, repayment }) => {
              totalBorrow += borrow;
              totalRepayment += repayment;
            });
            return (
              <>
                <Table.Summary.Row className={styles.summaryRow}>
                  <Table.Summary.Cell index={0}>合计</Table.Summary.Cell>
                  <Table.Summary.Cell index={1}>
                    <Typography.Text>集团 (1)</Typography.Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={2}>
                    <Typography.Text>区域 (1)</Typography.Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={3}>
                    <Typography.Text>电场 (1)</Typography.Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={4}>
                    <Typography.Text>馈线 (1)</Typography.Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={5}>
                    <Typography.Text>设备 (1)</Typography.Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={6}>
                    <Typography.Text>型号 (1)</Typography.Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={7}>
                    <Typography.Text>2020.11.10 00:00:00 - 2020.11.10 10:00:00 </Typography.Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={8}>
                    <Typography.Text>平均值 (5.3)</Typography.Text>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              </>
            );
          })
        }
      />
    </div>
  );
});

export default TableList;
