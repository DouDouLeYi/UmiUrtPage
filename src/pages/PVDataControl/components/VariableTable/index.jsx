import React, { useEffect, useRef, useState } from 'react';
import { Table } from 'antd';
import classNames from 'classnames';
import styles from './index.less';
import ResizeObserver from 'rc-resize-observer';
import { VariableSizeGrid as Grid } from 'react-window';
import { useTRState } from '#/utils/trHooks';

const VariableTable = (props = {}) => {
  const { columns, scroll } = props;
  const gridRef = useRef();

  const [state, setState] = useTRState({
    tableWidth: 0,
  });
  const widthColumnCount = columns.filter(({ width }) => !width).length;
  const mergedColumns = columns.map((column) => {
    if (column.width) {
      return column;
    }
    return { ...column, width: Math.floor(state.tableWidth / widthColumnCount) };
  });
  const [connectObject] = useState(() => {
    const obj = {};
    Object.defineProperty(obj, 'scrollLeft', {
      get: () => {
        if (gridRef.current) {
          return gridRef.current?.state?.scrollLeft;
        }

        return null;
      },
      set: (scrollLeft) => {
        if (gridRef.current) {
          gridRef.current?.scrollTo({
            scrollLeft,
          });
        }
      },
    });
    return obj;
  });

  const resetVirtualGrid = () => {
    gridRef.current?.resetAfterIndices({
      columnIndex: 0,
      shouldForceUpdate: true,
    });
  };

  useEffect(() => resetVirtualGrid, [state.tableWidth]);

  const renderVirtualList = (rawData, { scrollbarSize, ref, onScroll }) => {
    ref.current = connectObject;
    const totalHeight = rawData.length * 48;
    return (
      <Grid
        ref={gridRef}
        className={styles.virtual_grid}
        columnCount={mergedColumns.length}
        columnWidth={(index) => {
          const { width } = mergedColumns[index];
          return totalHeight > scroll.y && index === mergedColumns.length - 1
            ? width - scrollbarSize - 1
            : width;
        }}
        height={scroll.y}
        rowCount={rawData.length}
        rowHeight={() => 48}
        width={state.tableWidth}
        onScroll={({ scrollLeft }) => {
          onScroll({
            scrollLeft,
          });
        }}
      >
        {({ columnIndex, rowIndex, style }) => (
          <div
            className={classNames('virtual-table-cell', {
              'virtual-table-cell-last': columnIndex === mergedColumns.length - 1,
            })}
            style={{
              ...style,
              padding: '16px',
              background: rowIndex % 2 ? 'rgb(44, 49, 52)' : '#222629',
            }}
          >
            {rawData[rowIndex][mergedColumns[columnIndex].dataIndex] || '-'}
          </div>
        )}
      </Grid>
    );
  };

  return (
    <ResizeObserver
      onResize={({ width }) => {
        setState({
          tableWidth: width,
        });
      }}
    >
      <Table
        {...props}
        className={styles.virtual_table}
        columns={mergedColumns}
        pagination={false}
        components={{
          body: renderVirtualList,
        }}
      />
    </ResizeObserver>
  );
};
export default VariableTable;
