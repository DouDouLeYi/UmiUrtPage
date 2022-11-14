import type { Iprops } from '../../helper';
import { Button } from 'antd';
import emitter from '#/utils/events.js';
import _ from 'lodash';

export const ButtonComp = (props) => {
  const { form, id = '', value, field, otherParams = {}, modalId = '', onParentClick } = props;
  const valueStr = form?.getFieldValue(id) ?? '';
  const handleOK = () => {
    if (props.otherAttribute.callBackOk) {
      if (onParentClick) {
        onParentClick();
      } else {
        emitter.emit('callBackOk', props.penData, props.emitId);
      }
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
