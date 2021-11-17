import React, { useRef, forwardRef, useImperativeHandle } from 'react';
import { Empty } from 'antd';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VList from 'react-virtualized/dist/commonjs/List';
import PropTypes from 'prop-types';
import styles from './index.less';
import VirtualListItem from '../VirtualListItem';
import { ImageRes } from '@/assets/img/control/index';
const VirtualList = ({ list = [], handleCode, listParams } = {}, ref) => {
  const itemRef = useRef();
  useImperativeHandle(ref, () => {
    return {
      handleHistoryData,
    };
  });

  const heightRow = Math.round(itemRef?.current?.clientHeight / 2);
  const averageView = itemRef?.current ? (heightRow < 350 ? 360 : heightRow) : 350;
  // 一级item
  const _renderContent = (index, item, width, height) => {
    return (
      <div
        className={styles.list}
        style={{
          height: 350,
          width: 'calc(100% - 88px)',
          margin: '0 auto',
          marginBottom: 15,
          backgroundColor: '#282b2f',
        }}
      >
        <div ref={itemRef} className={styles.listTitle}>
          {item.assetName}
        </div>
        <div className={styles.contant}>
          <VirtualListItem
            handleCode={handleCode}
            index={index}
            pageItem={item}
            width={width}
            height={height}
            averageView={averageView}
            listParams={listParams}
          />
        </div>
      </div>
    );
  };

  return (
    <div style={{ height: '100%' }} className={styles.contentList} ref={itemRef}>
      {list?.length > 0 ? (
        <AutoSizer>
          {({ width, height, scrollTop }) => (
            <VList
              height={height - 1}
              rowCount={list?.length || 0}
              rowHeight={365}
              width={width}
              scrollTop={scrollTop}
              className={styles.listcell}
              rowRenderer={({ index, key, style }) => {
                return (
                  <div key={key} style={style}>
                    {_renderContent(index, list[index], width, height)}
                  </div>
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
};
VirtualList.propTypes = {
  list: PropTypes.array,
  listParams: PropTypes.object,
  handleCode: PropTypes.func,
};

export default forwardRef(VirtualList);
