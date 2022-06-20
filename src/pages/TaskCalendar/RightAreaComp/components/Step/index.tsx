import React, { Fragment } from 'react';
import type { clickInfoType } from '../../helper';
import { INFO_LIST, STEP_LIST } from './helper';
import styles from './index.less';

interface Iprops {
  clickInfo: clickInfoType;
}
const Step = (props: Iprops) => {
  const { clickInfo } = props;
  return (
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
  );
};

export default Step;
