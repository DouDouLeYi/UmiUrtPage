import type { Iprops } from '../../helper';

// form 表单包裹组件
const TRText = (props: Iprops) => {
  const { value } = props;
  let valueStr = value;
  if (props.typeFake === 'switch') {
    valueStr = value ? '是' : '否';
  }
  return <div style={{ lineHeight: '20px' }}>{valueStr ?? '-'}</div>;
};

export default TRText;
