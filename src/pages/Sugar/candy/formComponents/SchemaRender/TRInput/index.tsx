import * as React from 'react';
import { Input } from 'antd';

interface Iprops {
  id: string;
  onChangeFormData: any;
}
const TRInput = (props: Iprops) => {
  const { id, onChangeFormData } = props;
  return <Input onChange={(e) => onChangeFormData({ [id]: e.target.value })} />;
};

export default TRInput;
