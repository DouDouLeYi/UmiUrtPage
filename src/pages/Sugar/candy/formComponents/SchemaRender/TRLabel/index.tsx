import React from 'react';
import BaseComponent from '../BaseComponent';
import styles from './index.less';

const TRLabel = (props) => {
  const { form, id = '', font } = props;
  let valueStr = form?.getFieldValue(id) ?? '-';
  if (props.formContext === 'preview') {
    if (props.type === 'switch') {
      const checkState = form?.getFieldValue(id) ?? false;
      valueStr = checkState ? '是' : '否';
    }
  }
  return (
    <BaseComponent {...props}>
      <div className={styles.text}>{valueStr}</div>
    </BaseComponent>
  );
};

export default TRLabel;
