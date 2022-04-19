import React from 'react';
import { Input, Button } from 'antd';
import Dropdown from 'antd/lib/dropdown';
import { SketchPicker } from 'react-color';

interface IColorProps {
  onChange: Function;
  color: string;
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
    <>
      <Input
        value={internalColor || ''}
        onChange={(e) => handleChange({ hex: e.target.value })}
        suffix={
          <Dropdown trigger={['click']} overlay={overlay}>
            <Button style={{ background: internalColor }}> </Button>
          </Dropdown>
        }
      />
    </>
  );
}
