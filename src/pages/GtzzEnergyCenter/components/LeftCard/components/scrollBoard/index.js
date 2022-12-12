import React, { useEffect, useState, useRef, useMemo, forwardRef } from 'react';

import PropTypes from 'prop-types';

import classnames from 'classnames';

import useAutoResize from './autoResize';
import { co } from './helper';

import './style.less';
import _ from 'lodash';

const defaultConfig = {
  /**
   * @description Board header
   * @type {Array<String>}
   * @default header = []
   * @example header = ['column1', 'column2', 'column3']
   */
  header: [],
  /**
   * @description Board data
   * @type {Array<Array>}
   * @default data = []
   */
  data: [],
  /**
   * @description Row num
   * @type {Number}
   * @default rowNum = 5
   */
  rowNum: 5,
  /**
   * @description Header background color
   * @type {String}
   * @default headerBGC = '#00BAFF'
   */
  headerBGC: '#00BAFF',
  /**
   * @description Odd row background color
   * @type {String}
   * @default oddRowBGC = '#003B51'
   */
  oddRowBGC: '#003B51',
  /**
   * @description Even row background color
   * @type {String}
   * @default evenRowBGC = '#003B51'
   */
  evenRowBGC: '#0A2732',
  /**
   * @description Scroll wait time
   * @type {Number}
   * @default waitTime = 2000
   */
  waitTime: 2000,
  /**
   * @description Header height
   * @type {Number}
   * @default headerHeight = 35
   */
  headerHeight: 35,
  /**
   * @description Column width
   * @type {Array<Number>}
   * @default columnWidth = []
   */
  columnWidth: [],
  /**
   * @description Column align
   * @type {Array<String>}
   * @default align = []
   * @example align = ['left', 'center', 'right']
   */
  align: [],
  /**
   * @description Show index
   * @type {Boolean}
   * @default index = false
   */
  index: false,
  /**
   * @description index Header
   * @type {String}
   * @default indexHeader = '#'
   */
  indexHeader: '#',
  /**
   * @description Carousel type
   * @type {String}
   * @default carousel = 'single'
   * @example carousel = 'single' | 'page'
   */
  carousel: 'single',
  /**
   * @description Pause scroll when mouse hovered
   * @type {Boolean}
   * @default hoverPause = true
   * @example hoverPause = true | false
   */
  hoverPause: true,
};

function calcHeaderData({ header, index, indexHeader }) {
  if (!header.length) {
    return [];
  }

  let header1 = [...header];

  if (index) header1.unshift(indexHeader);

  return header1;
}

function calcRows(conFig = {}) {
  const { index, headerBGC, rowNum } = conFig;
  let data = [...(conFig?.data ?? [])];
  if (index) {
    data = data.map((row1, i) => {
      let row = [...row1];

      const indexTag = `<span class="index" style="background-color: ${headerBGC};">${
        i + 1
      }</span>`;

      row.unshift(indexTag);

      return row;
    });
  }

  data = data.map((ceils, i) => ({ ceils, rowIndex: i }));

  const rowLength = data.length;

  if (rowLength > rowNum && rowLength < 2 * rowNum) {
    data = [...data, ...data];
  }

  return data.map((d, i) => ({ ...d, scroll: i }));
}

function calcAligns(mergedConfig, header) {
  const columnNum = header.length;

  let aligns = new Array(columnNum).fill('left');

  const { align } = mergedConfig;
  return _.merge(aligns, align);
}

const ScrollBoard = forwardRef(
  ({ onClick, config = {}, className, style, onMouseOver, menuCode }, ref) => {
    const { width, height, domRef } = useAutoResize(ref);

    const [state, setState] = useState({
      mergedConfig: null,

      header: [],

      rows: [],

      widths: [],

      heights: [],

      aligns: [],
      count: 0,
    });

    const { mergedConfig, header, rows, widths, heights, aligns } = state;

    const stateRef = useRef({
      ...state,
      rowsData: [],
      avgHeight: 0,
      animationIndex: 0,
    });

    Object.assign(stateRef.current, state);

    function onResize() {
      if (!mergedConfig) return;

      const widths = calcWidths(mergedConfig, stateRef.current.rowsData);

      const heights = calcHeights(mergedConfig, header);

      const data = { widths, heights };

      Object.assign(stateRef.current, data);
      setState((state) => ({ ...state, ...data }));
    }

    function calcData() {
      const mergedConfig = _.merge(_.cloneDeep(defaultConfig), config || {});

      const header = calcHeaderData(mergedConfig);

      const rows = calcRows(mergedConfig);

      const widths = calcWidths(mergedConfig, stateRef.current.rowsData);

      const heights = calcHeights(mergedConfig, header);

      const aligns = calcAligns(mergedConfig, header);

      const data = {
        mergedConfig,
        header,
        rows,
        widths,
        aligns,
        heights,
      };

      Object.assign(stateRef.current, data, {
        rowsData: rows,
        animationIndex: 0,
      });

      setState((state) => ({ ...state, ...data }));
    }

    function calcWidths({ columnWidth, header }, rowsData) {
      const usedWidth = columnWidth.reduce((all, w) => all + w, 0);

      let columnNum = 0;
      if (rowsData[0]) {
        columnNum = rowsData[0].ceils.length;
      } else if (header.length) {
        columnNum = header.length;
      }

      const avgWidth = (width - usedWidth) / (columnNum - columnWidth.length);

      const widths = new Array(columnNum).fill(avgWidth);

      return _.merge(widths, columnWidth);
    }

    // function calcHeights({ headerHeight, rowNum, data }, header) {
    function calcHeights({ data }) {
      // let allHeight = height;

      // if (header.length) allHeight -= headerHeight;

      // const avgHeight = allHeight / rowNum;

      Object.assign(stateRef.current, { avgHeight: config.rowHeight });

      return new Array(data.length).fill(config.rowHeight);
    }

    function* animation(start = false) {
      let {
        avgHeight,
        animationIndex,
        mergedConfig: { waitTime, carousel, rowNum },
        rowsData,
      } = stateRef.current;

      const rowLength = rowsData.length;

      if (start) yield new Promise((resolve) => setTimeout(resolve, waitTime));

      const animationNum = carousel === 'single' ? 1 : rowNum;

      let rows = rowsData.slice(animationIndex);
      rows.push(...rowsData.slice(0, animationIndex));
      rows = rows.slice(0, carousel === 'page' ? rowNum * 2 : rowNum + 1);

      const heights = new Array(rowLength).fill(avgHeight);
      setState((state) => ({ ...state, rows, heights }));

      yield new Promise((resolve) => setTimeout(resolve, 300));

      animationIndex += animationNum;

      const back = animationIndex - rowLength;
      if (back >= 0) animationIndex = back;

      const newHeights = [...heights];
      newHeights.splice(0, animationNum, ...new Array(animationNum).fill(0));

      Object.assign(stateRef.current, { animationIndex });
      setState((state) => ({ ...state, heights: newHeights }));
    }

    function emitEvent(handle, ri, ci, row, ceil) {
      const { ceils, rowIndex } = row;

      handle && handle({ row: ceils, ceil, rowIndex, columnIndex: ci });
    }

    function handleHover(enter, ri, ci, row, ceil) {
      if (enter) emitEvent(onMouseOver, ri, ci, row, ceil);

      if (!mergedConfig.hoverPause) return;

      const { pause, resume } = task.current;

      enter && pause && resume
        ? pause()
        : (function () {
            if (resume) resume();
          })();
    }

    const getBackgroundColor = (rowIndex) =>
      mergedConfig[rowIndex % 2 === 0 ? 'evenRowBGC' : 'oddRowBGC'];

    const task = useRef({});

    useEffect(() => {
      calcData();

      let start = true;

      function* loop() {
        while (true) {
          yield* animation(start);

          start = false;

          const { waitTime } = stateRef.current.mergedConfig;

          yield new Promise((resolve) => setTimeout(resolve, waitTime - 300));
        }
      }

      const {
        mergedConfig: { rowNum },
        rows: rowsData,
      } = stateRef.current;

      const rowLength = rowsData.length;

      if (rowNum >= rowLength) return;

      task.current = co(loop);

      return task.current.end;
    }, [config, domRef.current]);

    useEffect(onResize, [width, height, domRef.current]);

    const classNames = useMemo(() => classnames('dv-scroll-board', className), [className]);
    return (
      <div
        className={classNames}
        style={['EnergyStorageScreenMonitor'].includes(menuCode) ? {} : style}
        ref={domRef}
      >
        {!!header.length && !!mergedConfig && (
          <div
            className="header"
            style={{ backgroundColor: `${mergedConfig.headerBGC}`, ...config?.headerStyle }}
          >
            {header.map((headerItem, i) => (
              <div
                className={
                  ['EnergyStorageScreenMonitor'].includes(menuCode)
                    ? 'header-item-screen'
                    : 'header-item'
                }
                key={`${headerItem}-${i}`}
                style={
                  ['EnergyStorageScreenMonitor'].includes(menuCode)
                    ? { width: `${widths[i]}px` }
                    : {
                        height: `${mergedConfig.headerHeight}px`,
                        lineHeight: `${mergedConfig.headerHeight}px`,
                        width: `${widths[i]}px`,
                      }
                }
                align={aligns[i]}
                dangerouslySetInnerHTML={{ __html: headerItem }}
              />
            ))}
          </div>
        )}

        {!!mergedConfig && (
          <div
            className="rows"
            style={{
              height: `${config.rowHeight * config.rowNum}px`,
            }}
          >
            {rows.map((row, ri) => {
              const borderStyle = heights[ri] === 0 ? 'none' : ''; // height === 0 时不显示边框 => 样式异常
              // 判断初始化还是轮播中
              return (
                <div
                  className="row-item"
                  data-row-key={row.rowIndex % 2 === 0 ? 'even' : 'odd'} // 奇数： 偶数
                  key={`${row.toString()}-${row.scroll}`}
                  style={{
                    height: `${heights[ri]}px`,
                    lineHeight: `${heights[ri]}px`,
                    backgroundColor: `${getBackgroundColor(row.rowIndex)}`,
                    border: `${borderStyle}`,
                    position: 'relative',
                  }}
                >
                  {row.rowIndex % 2 === 0 && heights[ri] > 0 && (
                    <div
                      className="row-item"
                      data-row-key={row.rowIndex % 2 === 0 ? 'evenCopy' : 'oddCopy'}
                      key={`${row.toString()}-${row.scroll}`}
                      style={{
                        height: `${heights[ri]}px`,
                        lineHeight: `${heights[ri]}px`,
                        position: 'absolute',
                        zIndex: 2,
                      }}
                    >
                      <div className={'trigle'} />
                    </div>
                  )}
                  {row.ceils.map((ceil, ci) => {
                    return (
                      <div
                        className="ceil"
                        data-key={ci}
                        key={`${ceil}-${ri}-${ci}`}
                        style={{ width: `${widths[ci]}px` }}
                        align={aligns[ci]}
                        // dangerouslySetInnerHTML={{ __html: ceil }}
                        onClick={() => emitEvent(onClick, ri, ci, row, ceil)}
                        onMouseEnter={() => handleHover(true, ri, ci, row, ceil)}
                        onMouseLeave={() => handleHover(false)}
                      >
                        {typeof ceil === 'function' ? ceil(row) : ceil === null ? '- -' : ceil}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  },
);

ScrollBoard.propTypes = {
  config: PropTypes.object,
  onClick: PropTypes.func,
  onMouseOver: PropTypes.func,
  className: PropTypes.string,
  style: PropTypes.object,
};

export default ScrollBoard;
