import React, { useEffect, useState, useRef } from 'react';
import style from './index.less';
import { useUpdateEffect } from 'ahooks';
const ScrollRender = ({ showStr }) => {
  const scrollParentRef = useRef(null);
  const scrollRef = useRef(null);
  const [isScroll, setIsScroll] = useState(false);
  useEffect(() => {
    const refWidth = scrollRef?.current?.offsetWidth || 0;
    const parentWidth = scrollParentRef?.current?.offsetWidth || 0;
    setIsScroll(refWidth > parentWidth);
  }, [showStr]);
  return (
    <div ref={scrollParentRef} className={style.scrollRenderParent}>
      <div className={`${style.scrollRender} ${isScroll ? style.isScroll : ''}`} ref={scrollRef}>
        {showStr} {isScroll ? showStr : ''}
      </div>
    </div>
  );
};
export default function ScrollTable({ headerColor, config = [], startIcon, data = [], oddRowBGC }) {
  const [showData, setShowData] = useState([]);
  const showLen = 8;
  useUpdateEffect(() => {
    if (data.length >= showLen) {
      setShowData(data);
    } else {
      const len = showLen - data.length;
      const arr = data.concat(new Array(len).fill({}));
      setShowData(arr);
    }
  }, [data]);
  return (
    <div className={style.scrollTable}>
      <div style={{ background: headerColor }} className={style.scrollTable_header}>
        {startIcon ? <div className={style.startIcon} /> : ''}
        {config.map(({ id, label, width = '' }) => {
          return (
            <div className={style.scrollTable_header_item} style={{ width: width }} key={id}>
              {label}
            </div>
          );
        })}
      </div>
      {showData.map((item, ind) => {
        return (
          <div
            style={{ background: ind % 2 === 0 ? oddRowBGC : '' }}
            className={style.scrollTable_item}
            key={ind}
          >
            {startIcon ? <div className={style.startIcon} /> : ''}
            {config.map(({ id, width = '', toFixed }) => {
              const str = item[id] ? (toFixed ? Number(item[id]).toFixed(toFixed) : item[id]) : '-';
              return (
                <div
                  className={style.scrollTable_item_column}
                  style={{ width: width + 'rem' }}
                  key={id}
                >
                  <ScrollRender showStr={str} />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
