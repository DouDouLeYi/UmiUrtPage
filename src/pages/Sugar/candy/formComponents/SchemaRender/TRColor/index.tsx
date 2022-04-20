import React, { useEffect } from 'react';
import { Input, Button } from 'antd';
import Dropdown from 'antd/lib/dropdown';
import { SketchPicker } from 'react-color';
import styles from './index.less';
import BaseComponent from '../BaseComponent';
import type { Iprops } from '../../helper';
import TRLabel from '../TRLabel';
import type { SizeType } from 'antd/es/config-provider/SizeContext';
interface IColorProps extends Iprops {
  onChange?: Function;
  value?: string;
  size?: SizeType;
}

export default function TRColor(props: IColorProps) {
  const { value, onChange, formContext, size, id, form } = props;

  const [internalColor, setInternalColor] = React.useState(value);

  // 查看模式下，颜色不可编辑
  if (formContext === 'preview') {
    return <TRLabel {...props} />;
  }

  const handleChange = (color) => {
    setInternalColor(color.hex);
    onChange?.(color.hex);
  };

  useEffect(() => {
    // 需调用onChange 设置默认值
    !formContext &&
      handleChange({
        hex: value || '#fff',
      });
    return () => {};
  }, []);

  const overlay = (
    <div>
      <SketchPicker color={internalColor} enableAlpha={false} onChange={handleChange} />
    </div>
  );

  return (
    <section className={styles.selectwrap}>
      <Input
        size={size}
        value={internalColor || value}
        onChange={(e) => handleChange({ hex: e.target.value })}
        suffix={
          <Dropdown trigger={['click']} overlay={overlay}>
            <Button
              style={{ background: internalColor || value, width: '30px', height: '22px' }}
              size={size}
            >
              {' '}
            </Button>
          </Dropdown>
        }
      />
    </section>
  );
}

// form 表单包裹组件
export const Color = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <TRColor {...props} />
    </BaseComponent>
  );
};
