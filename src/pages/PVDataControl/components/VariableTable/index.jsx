// import React, { useEffect, useRef, useState } from 'react';
// import { Table } from 'antd';
// import ResizeObserver from 'rc-resize-observer';
// import { VariableSizeGrid as Grid } from 'react-window';
// import { useStaticState, useTRState } from '#/utils/trHooks';
//
// const VariableTable = (props = {}) => {
//   const { columns, scroll } = props;
//   const gridRef = useRef();
//
//   const [state, setState] = useTRState({
//     tableWidth: 0
//   });
//   const staticState = useStaticState({
//     widthColumnCount: columns.filter(({ width }) => !width).length,
//     mergedColumns: columns.map((column) => {
//       if (column.width) {
//         return column;
//       }
//       return { ...column, width: Math.floor(state.tableWidth / staticState.widthColumnCount) };
//     }),
//   })
//   const [connectObject] = useState(() => {
//     const obj = {};
//     Object.defineProperty(obj, 'scrollLeft', {
//       get: () => {
//         if (gridRef.current) {
//           return gridRef.current?.state?.scrollLeft;
//         }
//
//         return null;
//       },
//       set: (scrollLeft) => {
//         if (gridRef.current) {
//           gridRef.current?.scrollTo({
//             scrollLeft,
//           });
//         }
//       },
//     });
//     return obj;
//   });
//
//   const resetVirtualGrid = () => {
//     gridRef?.current?.resetAfterIndices({
//       columnIndex: 0,
//       shouldForceUpdate: true,
//     });
//   };
//
//   useEffect(() => resetVirtualGrid, [state.tableWidth]);
//
//   const renderVirtualList = (rawData, { scrollbarSize, ref, onScroll }) => {
//     ref.current = connectObject;
//     const totalHeight = rawData.length * 54;
//     return (
//       <Grid
//         ref={gridRef}
//         className="virtual-grid"
//         columnCount={staticState.mergedColumns.length}
//         columnWidth={(index) => {
//           const { width } = staticState.mergedColumns[index];
//           return totalHeight > scroll.y && index === staticState.mergedColumns.length - 1
//             ? width - scrollbarSize - 1
//             : width;
//         }}
//         height={scroll.y}
//         rowCount={rawData.length}
//         rowHeight={() => 54}
//         width={state.tableWidth}
//         onScroll={({ scrollLeft }) => {
//           onScroll({
//             scrollLeft,
//           });
//         }}
//       >
//         {({ columnIndex, rowIndex, style }) => (
//           <div
//             className={classNames('virtual-table-cell', {
//               'virtual-table-cell-last': columnIndex === staticState.mergedColumns.length - 1,
//             })}
//             style={style}
//           >
//             {rawData[rowIndex][staticState.mergedColumns[columnIndex].dataIndex]}
//           </div>
//         )}
//       </Grid>
//     );
//   };
//
//   return <ResizeObserver
//     onResize={({ width }) => {
//       setState({
//         tableWidth: width
//       })
//     }}
//   >
//     <Table
//       {...props}
//       className="virtual-table"
//       columns={staticState.mergedColumns}
//       pagination={false}
//       components={{
//         body: renderVirtualList,
//       }}
//     />
//   </ResizeObserver>
// }
// export default VariableTable;
