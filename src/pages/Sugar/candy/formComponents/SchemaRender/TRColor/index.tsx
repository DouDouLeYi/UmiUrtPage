import React, { useEffect, useState } from 'react';
import { Input, Button } from 'antd';
import Dropdown from 'antd/lib/dropdown';
import { SketchPicker } from 'react-color';
import styles from './index.less';
import BaseComponent from '../BaseComponent';
import type { Iprops } from '../../helper';
import type { SizeType } from 'antd/es/config-provider/SizeContext';
interface IColorProps extends Iprops {
  onChange?: Function;
  value?: string;
  size?: SizeType;
  placeholder?: string;
}

export function ColorComp(props: IColorProps) {
  const { value, onChange, formContext, size, placeholder } = props;

  const [visible, setVisible] = useState(false);

  const isView = formContext === 'preview';

  const handleChange = (color: { hex: React.SetStateAction<string> }) => {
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

  const _handleVisibleChange = (flag: boolean | ((prevState: boolean) => boolean)) => {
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
        disabled={isView}
        suffix={
          <Dropdown
            trigger={['click']}
            overlay={overlay}
            visible={visible}
            onVisibleChange={_handleVisibleChange}
            disabled={isView}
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
const TRColor = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <ColorComp {...props} />
    </BaseComponent>
  );
};

export default TRColor;
