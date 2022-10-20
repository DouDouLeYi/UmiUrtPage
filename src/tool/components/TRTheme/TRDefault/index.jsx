// 缺省图
import React from 'react';
import { Empty } from 'antd';
import { isDark } from '#/utils/utils';
import styles from './index.less';
import { DEFAULT_MSG, DEFAULT_IMAGE, DEFAULT_IMAGE_DARK } from '../helper';
/**
 * @param {string} type ['empty', 'error', 'lock']
 * @returns
 */
const TRDefault = ({ type = 'empty', message = '', size = 0 }) => {
  const defaultMsg = message || DEFAULT_MSG[type];
  const defaultImg = isDark() ? DEFAULT_IMAGE_DARK[type] : DEFAULT_IMAGE[type];
  const isSmall = type.indexOf('sm') > -1;
  const imageHeight = size ? size : isSmall ? 100 : 250;
  return (
    <div className={`${styles.tr_default} ${isSmall ? styles.sm : ''}`}>
      <Empty
        image={defaultImg}
        imageStyle={{
          height: imageHeight,
        }}
        description={<div className={styles.tr_default_desc}>{defaultMsg}</div>}
      />
    </div>
  );
};

export default TRDefault;
