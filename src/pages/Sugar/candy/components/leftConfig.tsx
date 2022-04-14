/*
 * @Author leecmm
 * @Date 2022-02-21 12:52:05
 * @FilePath /Users/yangli/topology-react/src/sugar/components/leftConfig.tsx
 */
import React, { useState, useEffect } from 'react';
import styles from './index.less';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import { SysAssembly } from '@/pages/Sugar/candy/core/assembly';
import { dragEventResolve } from '@/pages/Sugar/candy/core/crossDrag';
import { Tabs } from 'antd';
import { getCutom } from '@/services/sugar.js';
import { HttpCode } from '#/utils/contacts.js';
import { getDvaApp } from 'umi';
import { iconfontConfig } from '@/services/sugar.js';
import { createFromIconfontCN } from '#/utils/antdIcons.js';
const { TabPane } = Tabs;

const iconUrl = getDvaApp()?._store?.getState()?.global?.iconUrl || '';
const MyIcon = createFromIconfontCN({
  scriptUrl: iconUrl.length > 0 ? iconUrl : '//at.alicdn.com/t/font_1635810_68dzwfm4vi7.js',
});

function LeftConfig() {
  const [assetList, setAssetList] = useState<any>([...SysAssembly]);
  const [expandObj, setExpandObj] = useState<any>({ 天润电气组件: true, 常用组件: true });
  const onExpandClick = (name: string, isOpen: boolean) => {
    setExpandObj({ ...expandObj, [name]: !(isOpen ?? true) });
  };
  const onFetchConfig = async () => {
    const res = iconfontConfig();
    const array = assetList.map((n) => {
      if (n.name === '电气工程常用字母和字符') {
        const list = res.map((m) => {
          return {
            name: m.name,
            icon: `dianqi-a-${m.name}`,
            type: 'tianrun',
            data: {
              rect: {
                width: 50,
                height: 50,
              },
              name: 'images',
              icon: String.fromCharCode(+`0x${m.unicode}`),
              iconFamily: 'dq',
              iconColor: '#808080',
              strokeStyle: '#fff',
            },
          };
        });
        return { ...n, iconFamily: 'dq', list: list };
      }
      return n;
    });
    setAssetList(array);
  };
  React.useEffect(() => {
    onFetchConfig();
  }, []);
  const [cutomList, setCutomList] = useState<any>([]);
  const feachCutom = async () => {
    const res = await getCutom();
    if (res?.statusCode === HttpCode.SUCCESS) {
      setCutomList(res.data || []);
    }
  };
  const changeTabs = (key: string) => {
    if (key === '2') feachCutom();
  };
  return (
    <Tabs
      defaultActiveKey="1"
      className={styles.baseTabs}
      destroyInactiveTabPane={true}
      onChange={changeTabs}
    >
      <TabPane tab="系统组件" key="1">
        <div className={styles.ly_left_render}>
          {assetList.map((m) => {
            const isExpand = expandObj[m.name] ?? false;
            return (
              <div className={styles.ly_left_render_group} key={m.name}>
                <div
                  className={styles.ly_left_render_group_header}
                  onClick={() => {
                    onExpandClick(m.name, isExpand);
                  }}
                >
                  <i className="iconfont icon-cube" />
                  <span className={styles.ly_left_render_group_header_title}>{m.name}</span>
                  <i className={`iconfont ${isExpand ? 'icon-angle-down' : 'icon-angle-right'}`} />
                </div>
                <div className={styles.ly_left_render_group_list}>
                  {true === isExpand
                    ? m?.list.map((n) => {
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
          <div style={{ height: '60px' }} />
        </div>
      </TabPane>
      <TabPane tab="我的组件" key="2">
        <div className={styles.ly_left_render}>
          <div className={styles.ly_left_render_group_list}>
            {cutomList.map((n: AssemblyItemProps) => {
              return (
                <div
                  key={n.icon}
                  // @ts-ignore
                  {...dragEventResolve(n)}
                  className={styles.ly_left_render_group_list_item}
                >
                  {/* <i className={`iconfont ${n.icon}`} title={n.name} /> */}
                  <MyIcon style={{ fontSize: 24 }} type={n.icon} />
                </div>
              );
            })}
          </div>
        </div>
      </TabPane>
    </Tabs>
  );
}

export default LeftConfig;
