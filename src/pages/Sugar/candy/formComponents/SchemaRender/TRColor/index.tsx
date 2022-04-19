import React from 'react';
import { Input, Button } from 'antd';
import Dropdown from 'antd/lib/dropdown';
import { SketchPicker } from 'react-color';
import styles from './index.less';
interface IColorProps {
  onChange?: Function;
  color?: string;
}

export default function TRColor(props: IColorProps) {
  const { color, onChange } = props;

  const [internalColor, setInternalColor] = React.useState(color);

  const handleChange = (color) => {
    setInternalColor(color.hex);
    if (onChange) {
      onChange(color.hex);
    }
  };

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
