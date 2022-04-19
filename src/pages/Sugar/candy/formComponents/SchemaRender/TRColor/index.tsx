import React, { useEffect } from 'react';
import { Input, Button } from 'antd';
import Dropdown from 'antd/lib/dropdown';
import { SketchPicker } from 'react-color';
import styles from './index.less';
interface IColorProps {
  onChange?: Function;
  value?: string;
}

export default function TRColor(props: IColorProps) {
  const { value, onChange } = props;

  const [internalColor, setInternalColor] = React.useState(value);

  const handleChange = (color) => {
    setInternalColor(color.hex);
    onChange?.(color.hex);
  };

  useEffect(() => {
    // 需调用onChange 设置默认值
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
        size="small"
        value={internalColor || ''}
        onChange={(e) => handleChange({ hex: e.target.value })}
        suffix={
          <Dropdown trigger={['click']} overlay={overlay}>
            <Button
              style={{ background: internalColor, width: '30px', height: '22px' }}
              size="small"
            >
              {' '}
            </Button>
          </Dropdown>
        }
      />
    </section>
  );
}
