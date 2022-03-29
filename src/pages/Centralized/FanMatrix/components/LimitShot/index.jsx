import { Empty } from 'antd';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';
import VList from 'react-virtualized/dist/commonjs/List';
import React from 'react';
import styles from './index.less';
import { ImageRes } from '@/assets/img/control/index';
import { EVENT_ENUM } from '@/pages/Centralized/helper';
import { OPESTATUS_OBJ } from '@/pages/Centralized/components/Widget/NowData';
import { MARKER_LABEL_ICON } from '@/pages/Centralized/AirForce/helper';
import { draught } from '../../draught';
import { HEAD_ARRAY } from '../../helper';
import emitter from '#/utils/events';

export default class LimitShot extends React.Component {
  state = {
    flag: 1,
  };
  componentDidMount() {
    emitter.on('fanMatrixMqtt', this.changeFn);
  }
  changeFn = () => {
    const { flag } = this.state;
    this.setState({
      flag: flag + 1,
    });
  };
  componentWillUnmount() {
    emitter.off('fanMatrixMqtt', this.changeFn);
  }
  headContext = () => {
    return (
      <div className={styles.headBox}>
        {HEAD_ARRAY.map((val) => (
          <div key={`${val.key}`}>
            {val.name} {val?.unit ? <font>{'(' + val.unit + ')'}</font> : ''}{' '}
          </div>
        ))}
      </div>
    );
  };

  render() {
    const { dataObj } = draught;
    let _data = [...(dataObj?.values() || [])];
    _data = _data.filter((val) => val?.iconEvent?.includes('limitRun'));
    return _data?.length > 0 ? (
      <div className={styles.MiddleModal_wrap}>
        {this.headContext()}
        <AutoSizer>
          {({ height, width }) => (
            <VList
              height={height}
              rowCount={_data.length}
              rowHeight={50}
              overscanRowCount={_data.length}
              rowRenderer={({ index, key }) => {
                const item = _data[index];
                return (
                  <div key={key} className={styles.listItem}>
                    {HEAD_ARRAY.map((val) => {
                      const _key = val?.key;
                      return (
                        <div className={styles.firstList} key={`${val.key}`}>
                          {_key === 'realState' ? (
                            <>
                              <span
                                style={{
                                  background: OPESTATUS_OBJ[item?.state || '']?.color || '',
                                }}
                              />
                              {item.realState || ''}
                            </>
                          ) : (
                            <div>
                              {item[_key] || ''}
                              {_key === 'name' ? (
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
              width={width}
              className={styles.allScroll}
            />
          )}
        </AutoSizer>
      </div>
    ) : (
      <div className={styles.empty}>
        <Empty description="暂无数据" image={ImageRes.work_empty} />
      </div>
    );
  }
}
LimitShot.propTypes = {};
