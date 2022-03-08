import React, { Fragment } from 'react';
import ModSingel from '../modSingel';
import { ImageRes } from '@/assets/img/control/index';
import { draught } from '../../draught';
import PropTypes from 'prop-types';
import { AVERAGE_ENUM } from '../../helper';
import Empty from '#/components/Empty/index';
import styles from './index.less';

const ModBody = ({
  data,
  handelTab,
  showFun,
  handelDoubleTab,
  isOpen = true,
  height,
  width,
  singelShow,
  keyIndex,
}) => {
  const { name, children } = data;
  const { dataObj, quantumObj, lineList } = draught;

  const countAverage = ({ type, unit }) => {
    switch (type) {
      case 'eDingGongLv':
        return (quantumObj[data?.type][type] / 1000).toFixed(2) + unit;
      case 'WT2':
        return (
          (quantumObj[data?.type][type] / lineList[keyIndex]?.children.length).toFixed(1) + unit
        );
      case 'WT51': {
        const allNum = quantumObj[data?.type][type];
        return (
          (allNum / (Math.abs(allNum) > 1000 ? 1000 : 1)).toFixed(2) +
          (Math.abs(allNum) > 1000 ? unit : 'kW')
        );
      }
      case 'WT3':
        return (quantumObj[data?.type][type] / 10000).toFixed(2) + unit;
    }
  };

  return (
    <div className={styles.modContainer}>
      <div className={styles.modTitle}>
        <div className={styles.line_count}>
          <span>{name}</span>
          <p onClick={() => showFun(data)}>
            <span>
              <img src={isOpen ? ImageRes.warning_sq : ImageRes.warning_zk} />
            </span>
            {isOpen ? '收起' : '展开'} ({children?.length})
          </p>
        </div>
        <div className={styles.titleRight}>
          {AVERAGE_ENUM.map((val, index) => (
            <div key={index}>
              {val.name}：<font>{countAverage(val)}</font>
            </div>
          ))}
        </div>
      </div>
      <div className={[styles.content, !isOpen && styles.hidden].join(' ')}>
        {data?.children?.map((val, index) => {
          const itemData = dataObj.get(val);
          return (
            <Fragment key={index}>
              <ModSingel
                handelDoubleTab={handelDoubleTab}
                val={itemData}
                handelTab={handelTab}
                height={height}
                width={width}
                singelShow={singelShow}
              />
            </Fragment>
          );
        })}
      </div>
    </div>
  );
};
ModBody.propTypes = {
  data: PropTypes.object,
  handelTab: PropTypes.func,
  showFun: PropTypes.func,
  isOpen: PropTypes.bool,
  width: PropTypes.number,
  height: PropTypes.number,
  singelShow: PropTypes.string,
  keyIndex: PropTypes.number,
  isSelect: PropTypes.node,
  handelDoubleTab: PropTypes.func,
};

export default function MartBody({
  arr,
  handelTab,
  handelDoubleTab,
  showFun,
  showEnum,
  height,
  width,
  singelShow,
  isSelect,
}) {
  const contentRender = () => {
    if (arr.every((val) => val.children?.length === 0))
      return (
        <Empty isLight={true} isBorder={false} icon={ImageRes.work_empty} description="暂无数据" />
      );
    return arr.map((val, index) =>
      val?.children?.length ? (
        <Fragment key={index}>
          <ModBody
            data={val}
            keyIndex={index}
            handelTab={handelTab}
            handelDoubleTab={handelDoubleTab}
            showFun={showFun}
            isOpen={showEnum[val.type]}
            height={height}
            width={width}
            singelShow={singelShow}
            isSelect={isSelect}
          />
        </Fragment>
      ) : null,
    );
  };
  return <div className={styles.martbody_wrap}>{contentRender()}</div>;
}
MartBody.propTypes = {
  arr: PropTypes.array,
  handelTab: PropTypes.func,
  showFun: PropTypes.func,
  showEnum: PropTypes.object,
  width: PropTypes.number,
  height: PropTypes.number,
  singelShow: PropTypes.string,
  isSelect: PropTypes.node,
  handelDoubleTab: PropTypes.func,
};
