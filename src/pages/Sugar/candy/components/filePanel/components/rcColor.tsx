/*
 * @Author leecmm
 * @Date 2022-02-26 18:47:02
 * @FilePath /Users/yangli/web-micro-control/src/pages/Sugar/candy/components/filePanel/components/rcColor.tsx
 */
import type { PropsWithChildren } from 'react';
import React from 'react';
import TRNotification from '#/utils/notification';
import { useClickAway } from 'ahooks';
import SketchPicker from 'react-color/lib/Sketch';
import styles from '@/pages/Sugar/candy/components/filePanel/components/index.less';

export interface RColorProps {
  color: string;
  clientY: number;
  onchange: Function;
  onclose?: Function;
}

function RColor(props: PropsWithChildren<RColorProps>) {
  const [color, setColor] = React.useState(props.color);
  const [opacity, setOpacity] = React.useState(0);
  React.useEffect(() => {
    setOpacity(1);
  }, []);
  const handleChangeComplete = (color: { hex: React.SetStateAction<string> }) => {
    setColor(color.hex);
    props.onchange(color.hex);
  };
  useClickAway(
    () => {
      setOpacity(0);
      setTimeout(() => {
        props.onclose && props.onclose();
      }, 300);
    },
    () => document.querySelector('.sketch-picker'),
  );
  return (
    <SketchPicker
      className={styles.color_panel}
      styles={{
        picker: {
          top: `${Math.min(document.body.clientHeight - 400, props.clientY + 20)}px`,
          opacity: opacity,
        },
      }}
      presetColors={[
        'transparent',
        '#D0021B',
        '#F5A623',
        '#F8E71C',
        '#8B572A',
        '#7ED321',
        '#417505',
        '#BD10E0',
        '#9013FE',
        '#4A90E2',
        '#50E3C2',
        '#B8E986',
        '#000000',
        '#4A4A4A',
        '#9B9B9B',
        '#FFFFFF',
      ]}
      color={color}
      onChange={handleChangeComplete}
    />
  );
}

class RcModal {
  __key__ = '';
  show = (params: RColorProps) => {
    return new Promise(async (resolve) => {
      if (this.__key__.length > 0) {
        // @ts-ignore
        this.dismiss();
      }
      this.__key__ = String(Date.now());
      TRNotification.add({
        key: this.__key__,
        dismiss: this.dismiss,
        content: <RColor {...params} onclose={this.dismiss} />,
      });
    });
  };

  dismiss = (clear) => {
    if (clear) {
      TRNotification.clear();
    } else {
      TRNotification.remove(this.__key__);
    }
    this.__key__ = '';
  };
}

const rcModal = new RcModal();
export default rcModal;
