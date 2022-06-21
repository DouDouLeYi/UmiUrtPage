import React from 'react';
import QueueAnim from 'rc-queue-anim';
import StationComp from '../components/StationComp';
import PersonInCharge from '../components/PersonInCharge';
import Region from '../components/Region';
import Step from '../components/Step';
import type { clickInfoType } from '../helper';
import styles from './index.less';

interface IAppProps {
  clickInfo: clickInfoType;
  setClickInfo: (info: object | null) => void;
}

const TaskCard: React.FunctionComponent<IAppProps> = (props) => {
  const { clickInfo, setClickInfo } = props;

  const COMP_OBJ = {
    rateName: {
      key: 'rateName',
      name: '区域',
      comp: () => <Region clickInfo={clickInfo} setClickInfo={setClickInfo} />,
    },
    intervalTime: {
      key: 'intervalTime',
      name: '场站',
      comp: () => <StationComp clickInfo={clickInfo} setClickInfo={setClickInfo} />,
    },
    electricityPrice: {
      key: 'electricityPrice',
      name: '任务',
      comp: () => <Step clickInfo={clickInfo} setClickInfo={setClickInfo} />,
    },
    fuzeren: {
      key: 'fuzeren',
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
