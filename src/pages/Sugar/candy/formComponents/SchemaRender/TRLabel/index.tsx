import React from 'react';
import BaseComponent from '../BaseComponent';
import styles from './index.less';

const TRLabel = (props) => {
  const { form, id = '' } = props;
  const valueStr = form?.getFieldValue(id) ?? '-';
  return (
    <BaseComponent {...props}>
      <div className={styles.text}>{valueStr}</div>
    </BaseComponent>
  );
};

export default TRLabel;
