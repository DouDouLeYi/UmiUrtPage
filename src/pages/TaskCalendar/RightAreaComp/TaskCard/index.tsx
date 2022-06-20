import React from 'react';
import { Avatar } from 'antd';
import QueueAnim from 'rc-queue-anim';
import styles from './index.less';
import { UserOutlined } from '@ant-design/icons';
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
  const renderTitle = () => {
    if (clickInfo?.clomn === 'fuzeren') {
      return (
        <div className={styles.fuzeren_title}>
          <Avatar size="large" icon={<UserOutlined />} />
          <div style={{ fontSize: '24px', marginLeft: '15px' }}>{clickInfo?.title}</div>
          <div className={styles.title_word}>负荷侧京津区域</div>
          <div className={styles.title_word}>区域经理</div>
          <div className={styles.title_word}>1350000000</div>
          <div className={styles.last_login}>上次登陆：北京 2022/06/02 08:00</div>
        </div>
      );
    }
    return <div className={styles.title}>{clickInfo?.title}</div>;
  };
  const renderWeather = () => {
    if (clickInfo?.clomn !== 'intervalTime') return;
    return (
      <div className={styles.weather}>
        <div className={styles.region}>北京</div>
      </div>
    );
  };
  return (
    <QueueAnim type={['bottom', 'top']} duration={300} className={styles.animateContainer}>
      {clickInfo ? (
        <div className={styles.otherInfo}>
          <div className={styles.otherInfo_header}>
            {renderTitle()}
            <CloseOutlined
              style={{ color: '#A7A8A9', cursor: 'pointer', fontSize: '16px' }}
              onClick={() => setClickInfo(null)}
            />
          </div>
          {clickInfo?.clomn === 'fuzeren' ? (
            <div className={styles.fuzeren_fuhe}>近30天工作负荷</div>
          ) : null}
          {renderWeather()}
          {COMP_OBJ[clickInfo?.clomn]?.comp()}
        </div>
      ) : null}
    </QueueAnim>
  );
};

export default TaskCard;
