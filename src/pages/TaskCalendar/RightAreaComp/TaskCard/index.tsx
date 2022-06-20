import React from 'react';
import styles from './index.less';
import { CloseOutlined } from '#/utils/antdIcons';
import DetailChart from '../components/DetailChart';
import type { clickInfoType } from '../helper';
import Step from '../components/Step';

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
      comp: () => <DetailChart />,
    },
    intervalTime: {
      key: 'intervalTime',
      name: '场站',
      comp: () => <DetailChart />,
    },
    electricityPrice: {
      key: 'electricityPrice',
      name: '任务',
      comp: () => <Step clickInfo={clickInfo} />,
    },
    fuzeren: {
      key: 'fuzeren',
      name: '负责人',
      comp: () => <DetailChart />,
    },
  };

  return (
    <div className={styles.otherInfo}>
      <div className={styles.otherInfo_header}>
        <div className={styles.title}>{clickInfo?.title}</div>
        <CloseOutlined
          style={{ color: '#A7A8A9', cursor: 'pointer', fontSize: '16px' }}
          onClick={() => setClickInfo(null)}
        />
      </div>
      {COMP_OBJ[clickInfo?.clomn]?.comp()}
    </div>
  );
};

export default TaskCard;
