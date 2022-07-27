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
    if (['datePicker'].includes(props?.type)) {
      valueStr = valueStr?._isAMomentObject
        ? valueStr.format(props?.format ?? 'YYYY-MM-DD')
        : valueStr;
    }
  }
  return (
    <BaseComponent {...props}>
      <div className={styles.text}>{valueStr ? valueStr : props.value ?? '-'}</div>
    </BaseComponent>
  );
};

export default TRLabel;
