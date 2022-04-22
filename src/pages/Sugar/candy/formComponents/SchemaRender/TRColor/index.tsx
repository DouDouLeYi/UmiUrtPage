import React, { useEffect, useState } from 'react';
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
  placeholder?: string;
}

export default function TRColor(props: IColorProps) {
  const { value, onChange, formContext, size, placeholder } = props;

  const [visible, setVisible] = useState(false);

  // 查看模式下，颜色不可编辑
  if (formContext === 'preview') {
    return <TRLabel {...{ ...props, label: '' }} />;
  }

  const handleChange = (color) => {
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
    <section>
      <SketchPicker color={value} enableAlpha={false} onChangeComplete={handleChange} width={260} />
    </section>
  );

  const _handleVisibleChange = (flag) => {
    setVisible(flag);
  };

  return (
    <section className={styles.selectwrap}>
      <Input
        size={size}
        readOnly
        value={value}
        onChange={(e) => handleChange({ hex: e.target.value })}
        placeholder={placeholder}
        suffix={
          <Dropdown
            trigger={['click']}
            overlay={overlay}
            visible={visible}
            onVisibleChange={_handleVisibleChange}
          >
            <Button style={{ background: value, width: '30px', height: '22px' }} size={size}>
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
