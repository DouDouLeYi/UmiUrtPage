import React, { useEffect, useImperativeHandle, forwardRef } from 'react';
import { Empty } from 'antd';
import styles from './index.less';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VList from 'react-virtualized/dist/commonjs/List';
import EChartsItem from '../EChartsItem';
import PropTypes from 'prop-types';
import { ImageRes } from '@/assets/img/control/index';

const cache = new VCellMeasurerCache({
  defaultHeight: 520,
  fixedWidth: true,
});

const EChartsVList = forwardRef(({ list } = {}, ref) => {
  useImperativeHandle(ref, () => {
    return {
      handleHistoryData,
    };
  });

  const _onResize = () => {
    cache.clearAll();
  };

  useEffect(() => {
    window.addEventListener('resize', _onResize, false);
    return () => {
      window.removeEventListener('resize', _onResize, false);
    };
  }, []);

  return (
    <div style={{ height: '100%', padding: '0 44px' }} className={styles.content}>
      {list.length > 0 ? (
        <AutoSizer>
          {({ width, height, scrollTop }) => (
            <VList
              className={styles.vList}
              height={height - 1}
              rowCount={list.length}
              rowHeight={520}
              width={width}
              overscanRowCount={1}
              deferredMeasurementCache={cache}
              scrollTop={scrollTop}
              rowRenderer={({ index, key, parent, style }) => {
                return (
                  <VCellMeasurer
                    cache={cache}
                    columnIndex={0}
                    key={key}
                    parent={parent}
                    rowIndex={index}
                  >
                    {({ measure, registerChild }) => (
                      <div style={style} onLoad={measure} ref={registerChild}>
                        {<EChartsItem pageIndex={index} pageItem={list[index]} eChartSize={list} />}
                      </div>
                    )}
                  </VCellMeasurer>
                );
              }}
            />
          )}
        </AutoSizer>
      ) : (
        <Empty
          imageStyle={{ height: '150px' }}
          image={ImageRes.work_empty}
          description="暂无数据"
        />
      )}
    </div>
  );
});

EChartsVList.propTypes = {
  list: PropTypes.array,
  handleLoading: PropTypes.func,
  ref: PropTypes.node,
};

export default EChartsVList;
