import React from 'react';
import BaseComponent from '../BaseComponent';
import styles from './index.less';
import type { Iprops } from '../../helper';

// form 表单包裹组件
const TRLabel = (props: Iprops) => {
  const { form, id = '' } = props;
  let valueStr = form?.getFieldValue(id) ?? '';
  if (props.formContext === 'preview') {
    if (props.type === 'switch' || props.typeFake === 'switch') {
      const checkState = form?.getFieldValue(id) ?? false;
      valueStr = checkState ? '是' : '否';
    }
  }
  return (
    <BaseComponent {...props}>
      <div className={styles.text}>{valueStr ? valueStr : props.value ?? '-'}</div>
    </BaseComponent>
  );
};

export default TRLabel;
