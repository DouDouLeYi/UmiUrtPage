import React from 'react';
import styles from './index.less';
import { Empty } from 'antd';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import VList from 'react-virtualized/dist/commonjs/List';
import { ImageRes } from '@/assets/img/control/index';
import { REVEAL_DATA, MARKER_LABEL_ICON } from '@/pages/CentralizedControl/helper';
import { currency } from '@/pages/CentralizedControl/js/currency';
import emitter from '#/utils/events';

const cache = new VCellMeasurerCache({
  defaultHeight: 50,
  fixedWidth: true,
});

class TableListCom extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      assetObj: currency?.assetObj || {},
    };
    this._getDeptDataTableList = this.getDeptDataTableList.bind(this);
  }

  componentDidMount() {
    emitter.on('onDeptDatas', this._getDeptDataTableList);
  }

  componentWillUnmount() {
    cache.clearAll();
    emitter.off('onDeptDatas', this._getDeptDataTableList);
  }

  getDeptDataTableList = () => {
    this.setState({
      assetObj: currency?.assetObj || {},
    });
  };

  renderHeader = () => {
    const { columns = [] } = this.props;
    return (
      <div className={styles.headBox}>
        {columns.map((val) => (
          <div key={`${val.key}`}>
            {val.title} {val?.unit ? <font>{'(' + val.unit + ')'}</font> : ''}{' '}
          </div>
        ))}
      </div>
    );
  };

  render() {
    const { columns = [], controlActiveData = {} } = this.props;
    const { assetObj = {} } = this.state;
    let list =
      Object.values(assetObj || {})?.filter((a) => {
        if (controlActiveData?.label === 'limitRun') {
          return a?.eventObj?.limitRun?.length;
        } else {
          return a?.thirdClass === controlActiveData?.label;
        }
      }) || [];

    return list?.length > 0 ? (
      <div className={styles.table}>
        {this.renderHeader()}
        <div className={styles.table_list}>
          <AutoSizer>
            {({ height, width }) => (
              <VList
                height={height}
                width={width}
                rowCount={list.length}
                rowHeight={50}
                overscanRowCount={1}
                className={styles.allScroll}
                rowRenderer={({ index, key, parent, style }) => {
                  const item = assetObj[list[index]?.assetNum] || {};
                  return (
                    <VCellMeasurer
                      cache={cache}
                      columnIndex={0}
                      key={key}
                      parent={parent}
                      rowIndex={index}
                    >
                      {({ measure, registerChild }) => {
                        return (
                          <div
                            key={key}
                            className={styles.listItem}
                            ref={registerChild}
                            onLoad={measure}
                            style={style}
                          >
                            {columns?.map((val) => {
                              const _key = val?.key;
                              return (
                                <div className={styles.firstList} key={`${_key}`}>
                                  {_key === 'statusDesc' ? (
                                    <>
                                      <span
                                        style={{
                                          background: REVEAL_DATA[item?.manageStatus]?.color || '',
                                        }}
                                      />
                                      {item.statusDesc || ''}
                                    </>
                                  ) : (
                                    <div>
                                      {item[_key] || '- -'}
                                      {Object.keys(item?.eventObj?.limitRun || {})?.length &&
                                      key === 'name' ? (
                                        <img
                                          className={`${styles.firstList_icon}`}
                                          src={MARKER_LABEL_ICON.limitRun.icon}
                                        />
                                      ) : null}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        );
                      }}
                    </VCellMeasurer>
                  );
                }}
              />
            )}
          </AutoSizer>
        </div>
      </div>
    ) : (
      <div className={styles.empty}>
        <Empty description="暂无数据" image={ImageRes.work_empty} />
      </div>
    );
  }
}

export default TableListCom;
