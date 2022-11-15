import React from 'react';
import './index.less';
import { INNER_CIRCLE } from './helper';
import type IStationObj from '../../type';
import _ from 'lodash';

interface ICircleProps {
  cItem: IStationObj;
  numberAver: Record<string, unknown>;
  menuCode: string;
}

const COUNT_NUMBER = 6;

const Circle: React.FunctionComponent<ICircleProps> = (props) => {
  const { cItem, numberAver, menuCode } = props;
  const {
    projectType,
    deptState,
    deptNum,
    power,
    capacity,
    useDeptFlag,
    deptFlag,
    realTimePower,
  } = cItem;
  const { max, maxCap } = numberAver;

  // 分为[1, 10, 100, 1000]
  // 1以内基准

  const getCircleStyle = () => {
    const isScreen = ['EnergyStorageScreenMonitor'].includes(menuCode);
    let otherI = 0;
    if (capacity === maxCap) {
      otherI = 20;
    } else {
      otherI = _.divide(20, maxCap) * capacity + 2;
    }
    if (_.isNil(isScreen ? Math.abs(realTimePower) : power)) {
      if (capacity === maxCap) {
        return {
          oWidth: {
            width: 30,
            height: 30,
          },
          iWidth: {
            width: otherI,
            height: otherI,
          },
        };
      }
      if (otherI > 20) {
        return {
          oWidth: {
            width: 24,
            height: 24,
          },
          iWidth: {
            width: otherI,
            height: otherI,
          },
        };
      }
      return {
        oWidth: {
          width: 12,
          height: 12,
        },
        iWidth: {
          width: otherI,
          height: otherI,
        },
      };
    }
    if ((isScreen ? Math.abs(realTimePower) : power) === max) {
      return {
        oWidth: {
          width: 60,
          height: 60,
        },
        iWidth: {
          width: otherI,
          height: otherI,
        },
      };
    }
    const otherO = _.divide(60, max) * (isScreen ? Math.abs(realTimePower) : power) + 3;
    return {
      oWidth: {
        width: otherO,
        height: otherO,
      },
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
        <div key={i} className={`item${i + 1}`} style={getCircleStyle().oWidth} data-item>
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
      data-power={power || 'null'}
      key={deptNum}
      data-name-dept={deptNum}
      data-cap={capacity || 'null'}
    >
      <span
        className="item_count"
        style={{
          background: INNER_CIRCLE[useDeptFlag ? deptFlag : projectType],
          ...getCircleStyle().iWidth,
        }}
      />
      {_renderNodeList()}
    </div>
  );
};

export default Circle;
