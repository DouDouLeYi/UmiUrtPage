import React, { memo } from 'react';
import './index.less';
import { INNER_CIRCLE } from './helper';
import type IStationObj from '../../type';
import _ from 'lodash';

interface ICircleProps {
  cItem: IStationObj;
  numberAver: Record<string, unknown>;
}

const COUNT_NUMBER = 6;

const Circle: React.FunctionComponent<ICircleProps> = (props) => {
  const { cItem, numberAver } = props;
  const { projectType, deptState, deptNum, capacity, state } = cItem;
  const { maxCap } = numberAver;

  const getCircleStyle = () => {
    let otherI = 0;
    if (capacity === maxCap) {
      otherI = 20;
    } else {
      otherI = _.divide(20, maxCap) * capacity + 2;
    }
    return {
      iWidth: {
        width: otherI,
        height: otherI,
      },
    };
  };

  const durationTime = `${_.random(2.8, 4, true)}s`;

  const _renderNodeList = () => {
    const nodeList: React.ReactNode[] = [];
    for (let i = 0; i < COUNT_NUMBER; i++) {
      nodeList.push(
        <div key={i} className={`item${i + 1}`} data-item>
          <div className="circleInner" style={{ animationDuration: durationTime }} />
        </div>,
      );
    }
    return nodeList;
  };

  return (
    <div
      className={'circle'}
      data-depttype={deptState}
      key={deptNum}
      data-name-dept={deptNum}
      data-cap={capacity || 'null'}
    >
      <span
        className="item_count"
        style={{
          background: INNER_CIRCLE[projectType],
          ...getCircleStyle().iWidth,
        }}
      />
      {state === '1' && _renderNodeList()}
    </div>
  );
};

export default memo(Circle);
