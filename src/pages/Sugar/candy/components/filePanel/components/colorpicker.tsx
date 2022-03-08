import React from 'react';
import styles from './index.less';
import { Input } from 'antd';
import rcColor from '@/pages/Sugar/candy/components/filePanel/components/rcColor';

interface ColorPickerProps {
  color: string;
  onChange: Function;
  inputWidth?: string | number;
}
export default function ColorPicker(props: React.PropsWithChildren<ColorPickerProps>) {
  const show = (e) => {
    e.stopPropagation();
    rcColor.show({
      color: '#fff',
      clientY: e.clientY,
      onchange: (hex) => {
        props.onChange(hex);
      },
    });
  };
  return (
    <div className={styles.colorPicker}>
      <Input
        onChange={(e) => {
          props.onChange(e.target.value);
        }}
        value={props.color}
        className={styles.colorPickerInput}
        style={{ width: props.inputWidth || 150, height: 30, lineHeight: 30 }}
        prefix={
          <div
            onClick={show}
            className={styles.colorPickerInput_prefix}
            style={{ background: props.color }}
          />
        }
      />
    </div>
  );
}
