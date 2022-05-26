/*
 * @Author leecmm
 * @Date 2022-02-21 13:02:32
 * @FilePath /Users/yangli/topology-react/src/sugar/components/rightConfig.tsx
 */
import type { PropsWithChildren } from 'react';
import React, { useMemo, useState } from 'react';
import type { PanelProps } from './filePanel';
import FilePanel from './filePanel';
import MultiPanel from '@/pages/Sugar/candy/components/filePanel/multiPanel';
import PenPanel from '@/pages/Sugar/candy/components/filePanel/penPanel';
import DataTab from '@/pages/Sugar/candy/components/filePanel/components/dataTab';
import styles from './index.less';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';

function RightConfig(props: PropsWithChildren<PanelProps>) {
  const { config } = props;
  const [force, setForce] = useState(0);
  useMemo(() => {
    props.config.rightForceUpdate = () => {
      setForce((v) => v + 1);
    };
  }, [props.config]);
  const pens = config.getTopology()?.store.active ?? [];
  return (
    <div className={styles.ly_right_render}>
      {pens.length === 0 ? <FilePanel config={props.config} /> : null}
      {pens.length === 1 ? (
        <>
          {(props?.operationType as OPERATION_TYPE) in OPERATION_TYPE ? (
            <DataTab {...props} state={props.state} />
          ) : (
            <PenPanel
              config={props.config}
              state={props.state}
              operationType={props.operationType}
            />
          )}
        </>
      ) : null}
      {pens.length > 1 ? <MultiPanel config={props.config} /> : null}
    </div>
  );
}

export default RightConfig;
