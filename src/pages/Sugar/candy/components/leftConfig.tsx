/*
 * @Author leecmm
 * @Date 2022-02-21 12:52:05
 * @FilePath /Users/yangli/topology-react/src/sugar/components/leftConfig.tsx
 */
import React, { useState, useImperativeHandle, forwardRef } from 'react';
import styles from './index.less';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import { SysAssembly } from '@/pages/Sugar/candy/core/assembly';
import { dragEventResolve } from '@/pages/Sugar/candy/core/crossDrag';
import { Tabs, Collapse, Tooltip, Popconfirm } from 'antd';
import { getFolder, removeFolder, removeCutom } from '@/services/sugar.js';
import { HttpCode } from '#/utils/contacts.js';
import { iconfontConfig } from '@/services/sugar.js';
import NewFolder from './newFolder';
import {
  PlusSquareOutlined,
  FormOutlined,
  DeleteOutlined,
  EyeOutlined,
} from '#/utils/antdIcons.js';
import Message from '#/components/Message';
import { config } from '@/layouts/SugarLayout';
import type { Pen } from '@topology/core';
import Alert from '@/pages/TransformerDistribution/components/Alert';
import { history } from 'umi';

const { TabPane } = Tabs;
const { Panel } = Collapse;
interface IState {
  deptNum?: string | undefined;
  action?: string | undefined;
  id?: number | undefined;
  description?: string | undefined;
  isLoading?: boolean | undefined;
}
interface ILeftConfigPorops {
  state: IState | null | undefined;
}

function LeftConfig(props: ILeftConfigPorops, ref: React.Ref<any>) {
  const [assetList, setAssetList] = useState<any>([...SysAssembly]);
  const [expandObj, setExpandObj] = useState<any>({ 天润电气组件: true, 常用组件: true });
  const onExpandClick = (name: string, isOpen: boolean) => {
    setExpandObj({ ...expandObj, [name]: !(isOpen ?? true) });
  };

  useImperativeHandle(ref, () => {
    return {
      feachFolder,
    };
  });

  const onFetchConfig = async () => {
    const res = iconfontConfig();
    const array = assetList.map((n: { name: string }) => {
      if (n.name === '电气工程常用字母和字符') {
        const list = res.map((m: { name: any; unicode: any }) => {
          return {
            name: m.name,
            icon: `dianqi-a-${m.name}`,
            type: 'tianrun',
            data: {
              rect: {
                width: 50,
                height: 50,
              },
              name: m.name,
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
  const [folderList, setFolderList] = useState<any>([]);
  // 获取文件夹
  const feachFolder = async () => {
    const res = await getFolder();
    if (res?.statusCode === HttpCode.SUCCESS) {
      setFolderList(res.data || []);
    }
  };
  const changeTabs = (key: string) => {
    if (key === '2') feachFolder();
  };

  const newFolder = async () => {
    const res = await NewFolder.show({ title: '新建', name: 'name', isAddFolder: true });
    if ((res as any).index === 1) feachFolder();
  };

  // 文件名
  const onHeader = (folder: string) => {
    return (
      <div className={'folder_tabpan_header'}>
        <div>
          <i className={`schemaform iconfont icon-wenjianjia`} title={'修改组件'} />
          <Tooltip title={folder}>
            <span
              style={{
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
              }}
            >
              {folder}
            </span>
          </Tooltip>
        </div>
        {!props.state ? (
          <div className={'folder_tabpan_header_icons'}>
            <Tooltip title="创建组件">
              <i
                className={`schemaform iconfont icon-xinjianmulu`}
                style={{
                  paddingLeft: '5px',
                  fontSize: '13px',
                  color: '#262626',
                }}
                onClick={(e: { stopPropagation: () => void }) => {
                  createComponents(folder);
                  e.stopPropagation();
                }}
              />
            </Tooltip>
            <Tooltip title="删除文件夹">
              <Popconfirm
                placement="rightTop"
                title="确定删除吗？"
                onConfirm={(e) => {
                  deleteFolder(folder);
                  (e as any).stopPropagation();
                }}
                onCancel={(e) => {
                  (e as any).stopPropagation();
                }}
                okText="确定"
                cancelText="取消"
              >
                <DeleteOutlined
                  style={{ paddingLeft: '5px' }}
                  onClick={(e: { stopPropagation: () => void }) => e.stopPropagation()}
                />
              </Popconfirm>
            </Tooltip>
          </div>
        ) : null}
      </div>
    );
  };

  // 创建组件
  const createComponents = async (folder: string) => {
    if (config?.topology?.store.data.pens.length) {
      const obj = await Alert.show('当前工作将不被保存，继续执行此操作？');
      for (const item of config.topology?.store?.data?.pens || []) {
        item.locked = 0;
        config.topology?.delete(config.topology?.store?.data?.pens || [], true);
      }
      config.topology?.clear();
      config.topology?.render(Infinity);
      if ((obj as any).index === 1) {
        history.push({
          pathname: history.location.pathname,
          query: {
            folder: folder,
            isAddFolder: '1',
          },
        });
      }
    } else {
      history.push({
        pathname: history.location.pathname,
        query: {
          folder: folder,
          isAddFolder: '1',
        },
      });
    }
  };
  // 删除文件夹
  const deleteFolder = async (folder: string) => {
    const params = {
      folder,
    };
    const res = await removeFolder(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      feachFolder();
    } else {
      Message.error(res?.message || '删除失败');
    }
  };
  // 删除组合组件
  const deleteCutom = async (folder: string, id: string) => {
    const params = {
      folder,
      id,
    };
    const res = await removeCutom(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      feachFolder();
    } else {
      Message.error(res?.message || '删除失败');
    }
  };
  // 修改组件
  const modifyComponents = (
    pens: Pen[],
    folder: string,
    id: string,
    cutomName: string,
    key: 'view' | 'modify',
  ) => {
    for (const item of config.topology?.store?.data?.pens || []) {
      item.locked = 0;
      config.topology?.delete(config.topology?.store?.data?.pens || [], true);
    }
    config.topology?.clear();
    config.topology?.addPens(pens);
    config.topology?.render(Infinity);
    if (key === 'modify') {
      history.push({
        pathname: history.location.pathname,
        query: {
          folder: folder,
          id,
          cutomName,
        },
      });
    } else {
      history.push({
        pathname: history.location.pathname,
      });
    }
  };
  return (
    <Tabs defaultActiveKey="1" className={styles.baseTabs} onChange={changeTabs}>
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
          <div style={{ height: '60px' }} />
        </div>
      </TabPane>
      <TabPane tab="我的组件" key="2">
        <div className={styles.cutom_tabPane}>
          {!props.state ? (
            <div className={styles.cutom_tabPane_new_folder} onClick={newFolder}>
              <span>新建文件夹</span>
              <PlusSquareOutlined />
            </div>
          ) : null}
          {folderList.map((n) => {
            return (
              <Collapse key={n.folder} ghost expandIconPosition="right">
                <Panel header={onHeader(n.folder)} key="1" className={styles.my_panel}>
                  <div className={styles.cutom_tabPane_group_list}>
                    {n.list.map((m) => {
                      return (
                        <div
                          key={m.id}
                          className={styles.cutom_tabPane_group_list_item}
                          {...dragEventResolve(m)}
                        >
                          <div className={styles.cutom_tabPane_group_list_item_container}>
                            <span className={styles.cutom_tabPane_group_list_item_container_img}>
                              {m.name}
                            </span>
                          </div>
                          {!props.state ? (
                            <div className={styles.cutom_tabPane_group_list_item_icons}>
                              <Tooltip title="查看组件">
                                <EyeOutlined
                                  style={{ paddingLeft: '5px' }}
                                  onClick={(e: { stopPropagation: () => void }) => {
                                    modifyComponents(m.pens, n.folder, m.id, m.name, 'view');
                                    e.stopPropagation();
                                  }}
                                />
                              </Tooltip>
                              <Tooltip title="修改组件">
                                <FormOutlined
                                  style={{
                                    paddingLeft: '5px',
                                    color: '#b3b3b3',
                                  }}
                                  onClick={() => {
                                    modifyComponents(m.pens, n.folder, m.id, m.name, 'modify');
                                  }}
                                />
                              </Tooltip>
                              <Tooltip title="删除组件">
                                <Popconfirm
                                  placement="rightTop"
                                  title="确定删除吗？"
                                  onConfirm={() => {
                                    deleteCutom(n.folder, m.id);
                                  }}
                                  onCancel={(e) => {
                                    (e as any).stopPropagation();
                                  }}
                                  okText="确定"
                                  cancelText="取消"
                                >
                                  <DeleteOutlined style={{ paddingLeft: '5px' }} />
                                </Popconfirm>
                              </Tooltip>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </Panel>
              </Collapse>
            );
          })}
        </div>
      </TabPane>
    </Tabs>
  );
}

export default forwardRef(LeftConfig);
