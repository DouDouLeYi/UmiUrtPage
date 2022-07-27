import { Table, Typography } from 'antd';
import React, { forwardRef, useEffect } from 'react';
import { useTRState } from '#/utils/trHooks';
import Placeholder from './Placeholder';
import styles from './index.less';
import moment from 'moment';
import CircleProgress from './CircleProgress';

const TableList = forwardRef((props, ref) => {
  const {
    columns,
    summary,
    dataList = [],
    filterObj = {},
    errorMessage = '',
    loading,
    dataCount,
  } = props;
  const [state, setState] = useTRState({
    dataList: [],
    columns,
  });
  useEffect(() => {
    if (!dataList?.length && _.isEqual(dataList, state.dataList)) return;
    let newColumns = {},
      filterSlide = Object.values(filterObj?.deviceFilter || {})[0],
      newDataObj = {},
      eNewDataObj = [];
    dataList?.forEach((d, i) => {
      let titleName = `${filterSlide?.selectedKeysPointObj?.[d?.assetNum]}-${
          filterSlide?.selectedPointKeysPointObj?.[d?.label]
        }`,
        titleKey = `${d?.assetNum}${d?.label}`;
      const timeStr = moment(d?.time).format('YYYY.MM.DD HH:mm:ss');
      newColumns[titleName] = {
        title: titleName,
        dataIndex: titleKey,
        key: titleKey,
        width: 120,
        render: (text) => {
          return <span>{text || '-'}</span>;
        },
      };
      eNewDataObj[timeStr] = {
        ...d,
        ind: i + 1,
        [`${d?.assetNum || ''}${d?.label || ''}`]: d?.value || 0,
        timeStr,
      };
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

    let newColumnsList = [].concat(columns, Object.values(newColumns || {})),
      newDataList = Object.values(newDataObj || {})?.sort((a, b) => b?.time - a?.time);

    newDataList = newDataList?.map((n, ind) => {
      n.ind = ind + 1;
      return n;
    });
    props?.setExcelData?.({ list: eNewDataObj, columns: newColumnsList });

    setState({
      dataList: newDataList,
      columns: newColumnsList,
    });
  }, [dataList]);

  if (loading)
    return (
      <div className={styles.loadingcon}>
        <CircleProgress
          total={dataCount}
          currentNumber={props.dataList?.length ?? 0}
          onEnd={(mes) => {
            props.onEnd && props.onEnd(mes);
          }}
        />
      </div>
    );
  if (!state.dataList.length || errorMessage)
    return (
      <Placeholder
        errMsg={errorMessage}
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
          defaultPageSize: 50,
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
