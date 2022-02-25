import React from 'react';
import InputColor from 'react-input-color';

interface ColorPickerProps {
  color: string;
  onChange: Function;
}
export default function ColorPicker(props: React.PropsWithChildren<ColorPickerProps>) {
  const handleChangeComplete = (color: { hex: React.SetStateAction<string> }) => {
    props.onChange(color.hex);
  };
  return (
    <React.Fragment>
      <InputColor initialValue={props.color} onChange={handleChangeComplete} />
      <span style={{ marginLeft: '10px' }}>{props.color}</span>
    </React.Fragment>
  );
}
