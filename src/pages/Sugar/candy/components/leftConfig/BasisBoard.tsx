import type { PropsWithChildren } from 'react';
import React, { useState } from 'react';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import _ from 'lodash';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import { SysAssembly } from '@/pages/Sugar/candy/core/assembly';
import { iconDianWang, iconfontConfig } from '@/services/sugar';
import styles from '@/pages/Sugar/candy/components/index.less';
import { dragEventResolve } from '@/pages/Sugar/candy/core/crossDrag';
import { primitivesLayout } from '@/pages/Sugar/candy/core/assembly/helper';
import { useStaticState } from '#/utils/trHooks';
import type { UserConfig } from '@/pages/Sugar/config';

export interface BasisBoardProps {
  operationType: OPERATION_TYPE;
  config: UserConfig;
}

function BasisBoard(props: PropsWithChildren<BasisBoardProps>) {
  const { operationType, config } = props;
  const staticData = useStaticState({
    filterList: {
      [OPERATION_TYPE.PRIMITIVES]: ['tianrun', 'dianqi', 'dianwangtuyuan', 'dianwang', 'process'],
      [OPERATION_TYPE.UNIT]: [],
      [OPERATION_TYPE.DIAGRAM]: [
        // 'tianrun',
        'basis',
        // 'dianwangtuyuan',
        // 'dianqi',
        // 'dianwang',
        // 'process',
      ], //'basis'
    },
  });
  const [assetList, setAssetList] = useState<any>(_.cloneDeep([...SysAssembly]));
  const [expandObj, setExpandObj] = useState<any>({ 天润电气组件: true, 常用组件: true });
  React.useEffect(() => {
    onFetchConfig();
  }, []);
  const onFetchConfig = async () => {
    const iconConfig = await iconDianWang();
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
                return { ...p, data: { ...p.data, ...primitivesLayout } };
              }
              return p;
            }),
          };
        }
        if (operationType === OPERATION_TYPE.PRIMITIVES) {
          return {
            ...n,
            list: n.list.map((p) => {
              return { ...p, data: { ...p.data, ...primitivesLayout } };
            }),
          };
        }
        return n;
      })
      .map((tab) => {
        if (operationType === OPERATION_TYPE.DIAGRAM) {
          if (tab.code === 'basis') {
            return {
              ...tab,
              list: tab?.list?.map((t) => {
                if (t?.data?.attributeList?.length) {
                  return {
                    ...t,
                    data: {
                      ...t.data,
                      attributeList: t.data.attributeList.map((p) => {
                        if (p.type === 'table' && p?.columns?.length) {
                          return {
                            ...p,
                            columns: p.columns.map((q) => {
                              if (q.id === 'deviceId' && config?.tianrunObj?.deviceId?.length) {
                                return {
                                  ...q,
                                  type: 'select',
                                };
                              }
                              if (q.id === 'tagName' && config?.tianrunObj?.tagName?.length) {
                                return {
                                  ...q,
                                  type: 'select',
                                };
                              }
                              return q;
                            }),
                          };
                        }
                        if (p.id === 'deviceId') {
                          return {
                            ...p,
                            type: _.isEmpty(config.tianrunObj.deviceId) ? 'input' : 'select',
                          };
                        }
                        if (p.id === 'tagName') {
                          return {
                            ...p,
                            type: _.isEmpty(config.tianrunObj.tagName) ? 'input' : 'select',
                          };
                        }
                        return p;
                      }),
                    },
                  };
                }
                return t;
              }),
            };
          }
          if (tab.code === 'tianrun') {
            return {
              ...tab,
              list: tab?.list?.map((t) => {
                return {
                  ...t,
                  data: {
                    ...t.data,
                    attributeList: t.data.attributeList.map((q) => {
                      if (q.id === 'deviceId' && config?.tianrunObj?.deviceId?.length) {
                        return {
                          ...q,
                          type: 'select',
                        };
                      }
                      if (q.id === 'tagName' && config?.tianrunObj?.tagName?.length) {
                        return {
                          ...q,
                          type: 'select',
                        };
                      }
                      return q;
                    }),
                  },
                };
              }),
            };
          }
        }
        return tab;
      });
    setAssetList(array);
  };
  const onExpandClick = (name: string, isOpen: boolean) => {
    setExpandObj({ ...expandObj, [name]: !(isOpen ?? true) });
  };
  return (
    <div className={styles.ly_left_render}>
      <BasisPanel assetList={assetList} expandObj={expandObj} onExpandClick={onExpandClick} />
      <div style={{ height: '60px' }} />
    </div>
  );
}

export default React.memo(BasisBoard);

export function BasisPanel({ assetList, onExpandClick, expandObj }) {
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
                ? m?.list.map((n: AssemblyItemProps) => {
                    return (
                      <div
                        key={n.icon}
                        // @ts-ignore
                        {...dragEventResolve(n)}
                        className={styles.ly_left_render_group_list_item}
                      >
                        <i
                          className={`${n.iconFamily ?? m.iconFamily ?? 'iconfont'} ${n.icon}`}
                          title={n.name}
                        />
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
