import React, { useState } from 'react';
import { SketchPicker } from 'react-color';
import styles from './index.less';
import { Input } from 'antd';
import { useClickAway } from 'ahooks';
interface ColorPickerProps {
  color: string;
  onChange: Function;
  inputWidth?: string | number;
}
export default function ColorPicker(props: React.PropsWithChildren<ColorPickerProps>) {
  const [showColor, setShowColor] = useState(false);
  const [top, setTop] = useState(0);
  const handleChangeComplete = (color: { hex: React.SetStateAction<string> }) => {
    props.onChange(color.hex);
  };
  const show = (e) => {
    setTop(e.clientY + 20);
    e.stopPropagation();
    setShowColor(!showColor);
  };
  useClickAway(
    () => {
      try {
        if (showColor) {
          setShowColor(false);
        }
      } catch {
        //    setShowColor(false);
      }
    },
    () => document.querySelector('.sketch-picker'),
  );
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
      <div className={styles.sketchPicker} style={{ top: top }}>
        {showColor ? (
          <div className={styles.sketchPicker_box}>
            <SketchPicker color={props.color} onChangeComplete={handleChangeComplete} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
