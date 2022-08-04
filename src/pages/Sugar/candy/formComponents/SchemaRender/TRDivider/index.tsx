import { Divider } from 'antd';
import type { Iprops } from '../../helper';

const TRInput = (props: Iprops) => {
  const { otherAttribute = {} } = props;
  return <Divider style={otherAttribute?.styles ?? {}} />;
};

export default TRInput;
