import React, { Fragment } from 'react';
import { INFO_LIST, STEP_LIST } from './helper';
import { CloseOutlined } from '#/utils/antdIcons';
import type { cardType } from '../../TaskCard/helper';
import styles from './index.less';
import style from '../../TaskCard/index.less';
const Step: React.FC<cardType> = ({ clickInfo, setClickInfo }) => {
  return (
    <>
      <div className={style.otherInfo_header}>
        <div className={style.title}>{clickInfo?.title}</div>
        <CloseOutlined
          style={{ color: '#A7A8A9', cursor: 'pointer', fontSize: '16px' }}
          onClick={() => setClickInfo(null)}
        />
      </div>
      <section className={styles.stepWrap}>
        <div className={styles.step}>
          {STEP_LIST.map((item, index) => {
            return (
              <Fragment key={item.taskKey}>
                {index > 0 && <div className={styles.step_line} />}
                <div
                  className={styles.step_item}
                  data-task-point={clickInfo?.row?.status === item.name}
                >
                  <div className={styles.step_title}>
                    <div className={styles.step_title_number}>{index + 1}</div>
                    <div className={styles.step_title_name}>{item.name}</div>
                  </div>
                  <div className={styles.step_time}>
                    {clickInfo?.row?.fuzeren ?? '-'}&nbsp;
                    {clickInfo[item.timeKey] ?? '-'}
                  </div>
                </div>
              </Fragment>
            );
          })}
        </div>
        <div className={styles.info}>
          {INFO_LIST.map((item) => {
            return (
              <div className={styles.info_item} key={item.infoKey}>
                <div className={styles.info_title}>{item.name}</div>
                <div className={styles.info_desc}>{clickInfo?.[item.infoKey] || '-'}</div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
};

export default Step;
