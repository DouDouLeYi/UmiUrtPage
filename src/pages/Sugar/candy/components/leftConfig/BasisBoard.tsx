import type { PropsWithChildren } from 'react';
import React, { useState } from 'react';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import _ from 'lodash';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import { SysAssembly } from '@/pages/Sugar/candy/core/assembly';
import { iconDianWang, iconfontConfig } from '@/services/sugar';
import styles from '@/pages/Sugar/candy/components/index.less';
import { dragEventResolve } from '@/pages/Sugar/candy/core/crossDrag';
import { useStaticState } from '#/utils/trHooks';
import type { UserConfig } from '@/pages/Sugar/config';
import iconDianWangL from './iconDianWang';

export interface BasisBoardProps {
  operationType: OPERATION_TYPE;
  config: UserConfig;
  dragEventMethod: Function;
}

function BasisBoard(props: PropsWithChildren<BasisBoardProps>) {
  const { operationType, dragEventMethod } = props;
  const staticData = useStaticState({
    filterList: {
      [OPERATION_TYPE.PRIMITIVES]: ['tianrun', 'dianqi', 'dianwangtuyuan', 'dianwang', 'process'],
      [OPERATION_TYPE.UNIT]: [],
      [OPERATION_TYPE.DIAGRAM]: ['basis'],
      [OPERATION_TYPE.CONTROL]: [
        'tianrun',
        'dianqi',
        'dianwangtuyuan',
        'dianwang',
        'control',
        'process',
        'basis',
        'pv',
      ],
    },
  });
  const [assetList, setAssetList] = useState<any>(_.cloneDeep([...SysAssembly]));
  const [expandObj, setExpandObj] = useState<any>({ 天润电气组件: true, 常用组件: true });
  React.useEffect(() => {
    onFetchConfig();
  }, []);
  const onFetchConfig = async () => {
    const iconConfig = iconDianWangL;
    const fList = staticData.filterList[operationType] ?? [];
    const array = assetList
      .filter((m) => fList.includes(m.code))
      .map((n: { name: string; code: string; list: any[] }) => {
        if (iconConfig[n.code]) {
          return {
            ...n,
            iconFamily: iconConfig[n.code].iconFamily,
            list: iconfontConfig(iconConfig[n.code]).map((p) => {
              if (operationType === OPERATION_TYPE.PRIMITIVES) {
                return { ...p, data: { ...p.data } };
              }
              return p;
            }),
          };
        }
        if (operationType === OPERATION_TYPE.PRIMITIVES) {
          return {
            ...n,
            list: n.list.map((p) => {
              return { ...p, data: { ...p.data, activeTab: true } };
            }),
          };
        }
        return n;
      });
    setAssetList(array);
  };
  const onExpandClick = (name: string, isOpen: boolean) => {
    setExpandObj({ ...expandObj, [name]: !(isOpen ?? true) });
  };
  return (
    <div className={styles.ly_left_render}>
      <BasisPanel
        assetList={assetList}
        expandObj={expandObj}
        onExpandClick={onExpandClick}
        dragEventMethod={dragEventMethod}
      />
      <div style={{ height: '60px' }} />
    </div>
  );
}

export default React.memo(BasisBoard);

export function BasisPanel({ assetList, onExpandClick, expandObj, dragEventMethod }) {
  return (
    <React.Fragment>
      {assetList.map((m) => {
        const isExpand = expandObj ? expandObj[m.name] ?? false : true;
        return (
          <div className={styles.ly_left_render_group} key={m.name}>
            <div
              className={styles.ly_left_render_group_header}
              onClick={() => {
                if (!expandObj) return;
                onExpandClick && onExpandClick(m.name, isExpand);
              }}
            >
              <i className="iconfont icon-cube" />
              <span className={styles.ly_left_render_group_header_title}>{m.name}</span>
              {expandObj ? (
                <i className={`iconfont ${isExpand ? 'icon-angle-down' : 'icon-angle-right'}`} />
              ) : null}
            </div>
            <div className={styles.ly_left_render_group_list}>
              {true === isExpand
                ? m?.list.map((n: AssemblyItemProps, cIndex) => {
                    return (
                      <div
                        key={`${cIndex}${n.icon}`}
                        // @ts-ignore
                        {...(dragEventMethod
                          ? { ...dragEventMethod(n) }
                          : { ...dragEventResolve(n) })}
                        className={styles.ly_left_render_group_list_item}
                      >
                        <div className={styles.ly_left_render_group_list_item_box}>
                          {n.iconLocal ? (
                            <div data-local title={n.name}>
                              {n.iconLocal}
                            </div>
                          ) : (
                            <i
                              className={`${n.iconFamily ?? m.iconFamily ?? 'iconfont'} ${n.icon}`}
                              title={n.name}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })
                : null}
            </div>
          </div>
        );
      })}
    </React.Fragment>
  );
}
