import type { Iprops } from '../../helper';
import { Button } from 'antd';
import emitter from '#/utils/events.js';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import _ from 'lodash';

export const ButtonComp = (props) => {
  const { form, id = '', value, field, otherParams = {}, modalId = '' } = props;
  const valueStr = form?.getFieldValue(id) ?? '';
  const handleOK = () => {
    if (props.otherAttribute.callBackOk) {
      emitter.emit('callBackOk', props.penData, props.emitId);
    }
  };

  return (
    <Button size="small" onClick={handleOK}>
      {valueStr || value}
    </Button>
  );
};

// form 表单包裹组件
const TRButton = (props: Iprops) => {
  return <ButtonComp {...props} />;
};

export default TRButton;
