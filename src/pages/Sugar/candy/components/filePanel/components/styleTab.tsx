import type { PropsWithChildren } from 'react';
import { useEffect, useState } from 'react';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import FoldPanel from './foldPanel';
import type { Pen } from '@topology/core';
import { drawPanel, modulePanel } from './helper';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';

export default function StyleTab(props: PropsWithChildren<PanelProps>) {
  const [pen, setPen] = useState<Pen>({});
  const [force, setForce] = useState(0);
  const [panel, setPanel] = useState(drawPanel);
  useEffect(() => {
    if (
      [OPERATION_TYPE.PRIMITIVES, OPERATION_TYPE.UNIT].includes(
        props?.operationType ?? OPERATION_TYPE.DIAGRAM,
      )
    ) {
      setPanel(modulePanel);
    }
  }, [props]);
  useEffect(() => {
    setPen((props.config.getTopology()?.store.active || [])[0]);
  }, [props.config.getTopology()?.store.active || [], force]);
  const updateValue = (obj: Pen) => {
    if (pen.id) {
      props?.config?.topology?.setValue({ id: pen.id, ...obj });
      setForce((v) => v + 1);
    }
  };
  const updatePenRect = (obj: Pen) => {
    const oldObj = ['width', 'height', 'x', 'y'].reduce((pre, cur) => {
      if (pen[cur] !== undefined) {
        pre[cur] = pen[cur];
      }
      return pre;
    }, {});
    if (pen.id) {
      props?.config?.topology?.setPenRect(pen, { ...oldObj, ...obj });
      setForce((v) => v + 1);
    }
  };
  return (
    <div>
      {panel.map((item, index) => {
        return (
          //@ts-ignore
          <FoldPanel
            {...item}
            key={index}
            updateValue={updateValue}
            updatePenRect={updatePenRect}
            initData={pen}
          />
        );
      })}
    </div>
  );
}
