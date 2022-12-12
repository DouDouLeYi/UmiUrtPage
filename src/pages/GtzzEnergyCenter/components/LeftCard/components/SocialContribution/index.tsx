import React from 'react';
import { IMG_LIST } from './helper';
import styles from './index.less';

interface IAppProps {
  socialContriObj: object;
}

const SocialContribution: React.FunctionComponent<IAppProps> = (props) => {
  const { socialContriObj } = props;

  return (
    <section className={styles.socialContribution}>
      {IMG_LIST.map((item) => {
        return (
          <div data-tool-key={item.toolKey} key={item.toolKey}>
            <div className={styles.img}>
              <img src={item.imgSrc} />
            </div>
            <div className={styles.toolRight}>
              <div className={styles.toolUnit}>
                <span className={styles.toolValue}>{socialContriObj[item.toolKey] || 0}</span>
                {item.unit}
              </div>
              <div className={styles.toolTitle}>{item.toolTitle}</div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default SocialContribution;
