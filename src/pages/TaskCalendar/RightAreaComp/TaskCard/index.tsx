import React from 'react';
import QueueAnim from 'rc-queue-anim';
import StationComp from '../components/StationComp';
import PersonInCharge from '../components/PersonInCharge';
import Region from '../components/Region';
import Step from '../components/Step';
import type { clickInfoType } from '../helper';
import styles from './index.less';
import { Spin } from 'antd';

interface IAppProps {
  clickInfo: clickInfoType;
  setClickInfo: (info: object | null) => void;
}

const TaskCard: React.FunctionComponent<IAppProps> = (props) => {
  const { clickInfo, setClickInfo } = props;

  const COMP_OBJ = {
    regionName: {
      key: 'regionName',
      name: '区域',
      comp: () => <Region clickInfo={clickInfo} setClickInfo={setClickInfo} />,
    },
    farmName: {
      key: 'farmName',
      name: '场站',
      comp: () => <StationComp clickInfo={clickInfo} setClickInfo={setClickInfo} />,
    },
    taskName: {
      key: 'taskName',
      name: '任务',
      comp: () => <Step clickInfo={clickInfo} setClickInfo={setClickInfo} />,
    },
    completeUserName: {
      key: 'completeUserName',
      name: '负责人',
      comp: () => <PersonInCharge clickInfo={clickInfo} setClickInfo={setClickInfo} />,
    },
  };

  return (
    <QueueAnim
      interval={[100, 0]}
      duration={[450, 0]}
      type={['bottom', 'top']}
      className={styles.animateContainer}
    >
      {clickInfo ? (
        <div className={styles.otherInfo} key={COMP_OBJ[clickInfo?.clomn]?.key}>
          {COMP_OBJ[clickInfo?.clomn]?.comp()}
        </div>
      ) : null}
    </QueueAnim>
  );
};

export default TaskCard;
