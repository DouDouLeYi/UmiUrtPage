import { Empty } from 'antd';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VCellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import VCellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import VList from 'react-virtualized/dist/commonjs/List';
import React from 'react';
import styles from './style.less';
import PropTypes from 'prop-types';
import { ImageRes } from '@/assets/img/control/index';
import { EVENT_ENUM } from '@/pages/Centralized/helper';
import { OPESTATUS_OBJ } from '@/pages/Centralized/components/Widget/NowData';
import { connect } from 'dva';
import { MARKER_LABEL_ICON } from '@/pages/Centralized/AirForce/helper';

const CONTROL_SHEBEI_ENUM = {
  G: 'data',
  limitRun: 'limitData',
};

const cache = new VCellMeasurerCache({
  defaultHeight: 50,
  fixedWidth: true,
});

@connect(({ centralized, airforce }) => ({ centralized, airforce }))
export default class FanList extends React.Component {
  state = {
    hasMore: true,
    pageNum: 1,
  };
  componentDidMount() {}
  headContext = (headArr) => {
    return (
      <div className={styles.headBox}>
        {headArr.map((val) => (
          <div key={`${val.key}`}>
            {val.name} {val?.unit ? <font>{'(' + val.unit + ')'}</font> : ''}{' '}
          </div>
        ))}
      </div>
    );
  };

  render() {
    const { airforce, _props } = this.props;
    let AMapData = airforce?.AMapData || [];
    let result = Object.values(AMapData[CONTROL_SHEBEI_ENUM[_props?.equipmentType]] || {});
    return result?.length > 0 ? (
      <div className={styles.MiddleModal_wrap}>
        {this.headContext(AMapData?.headArr || [])}
        <div className={styles.MiddleModal_wrap_list}>
          <AutoSizer>
            {({ height, width }) => (
              <VList
                height={height}
                width={width}
                rowCount={result.length}
                rowHeight={50}
                overscanRowCount={1}
                className={styles.allScroll}
                rowRenderer={({ index, key, parent, style }) => {
                  const item = result[index];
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
                            {AMapData?.headArr.map((val) => {
                              const _key = val?.key;
                              return (
                                <div className={styles.firstList} key={`${_key}`}>
                                  {_key === 'realState' ? (
                                    <>
                                      <span
                                        style={{
                                          background: OPESTATUS_OBJ[item?.state]?.color || '',
                                        }}
                                      />
                                      {item.realState || ''}
                                    </>
                                  ) : (
                                    <div>
                                      {item[_key] || ''}
                                      {item?.xdyx && key === 'name' ? (
                                        <img
                                          className={`${styles.firstList_icon}`}
                                          src={MARKER_LABEL_ICON[EVENT_ENUM.ENUM_XDYX].colouURL}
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
FanList.propTypes = {
  title: PropTypes.string,
  closeIcon: PropTypes.string,
  onPress: PropTypes.func,
  centralized: PropTypes.object,
  airforce: PropTypes.object,
  _props: PropTypes.object,
};
