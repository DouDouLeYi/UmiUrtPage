/*
 * @Author leecmm
 * @Date 2022-02-21 12:52:05
 * @FilePath /Users/yangli/topology-react/src/sugar/components/leftConfig.tsx
 */
import React, { useState, useImperativeHandle, forwardRef, useEffect } from 'react';
import styles from './index.less';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import { Candy } from '@/pages/Sugar/candy/core/assembly';
import { dragEventResolve } from '@/pages/Sugar/candy/core/crossDrag';
import { Tabs, Collapse, Tooltip, Popconfirm, Spin } from 'antd';
import { delFolderByIds, getFolderList, delMemberByIds, memberList } from '@/services/sugar.js';
import { HttpCode } from '#/utils/contacts.js';
import { iconfontConfig, iconDianWang } from '@/services/sugar.js';
import NewFolder from './newFolder';
import {
  PlusSquareOutlined,
  FormOutlined,
  DeleteOutlined,
  EyeOutlined,
} from '#/utils/antdIcons.js';
import Message from '#/components/Message';
import { config } from '@/pages/Sugar/helper';
import Alert from '@/pages/TransformerDistribution/components/Alert';
import { history } from 'umi';
import { FOLDER_TYPE } from '@/pages/Sugar/helper';
import _ from 'lodash';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { primitivesLayout } from '@/pages/Sugar/candy/core/assembly/helper';
import { imageUrlPrefix } from '#/utils/utils';

const { TabPane } = Tabs;
const { Panel } = Collapse;

interface ILeftConfigPorops {
  operationType?: OPERATION_TYPE;
}

function CandyLeftConfig(props: ILeftConfigPorops, ref: React.Ref<any>) {
  const [assetList, setAssetList] = useState<any>(_.cloneDeep([...Candy(props.operationType)]));
  const [expandObj, setExpandObj] = useState<any>({ 天润电气组件: true, 常用组件: true });
  const [loading, setLoading] = useState<boolean>(false);
  const [primitiveList, setPrimitiveList] = useState<any>([]); // 图元列表
  const [unitList, setUnitList] = useState<any>([]); // 单元列表
  const [primtiveActiveKey, setPrimtiveActiveKey] = useState<any>([]);
  const [unitActiveKey, setUnitActiveKey] = useState<any>([]);

  const onExpandClick = (name: string, isOpen: boolean) => {
    setExpandObj({ ...expandObj, [name]: !(isOpen ?? true) });
  };
  useImperativeHandle(ref, () => {
    return {
      feachFolder,
    };
  });
  const onFetchConfig = async () => {
    const iconConfig = await iconDianWang();
    const array = assetList.map((n: { name: string; list: any[] }) => {
      if (n.name === '电气工程常用字母和字符') {
        return {
          ...n,
          iconFamily: iconConfig.dianqi.iconFamily,
          list: iconfontConfig(iconConfig.dianqi).map((item: any) => {
            return {
              ...item,
              data: { ...item.data, ...primitivesLayout },
            };
          }),
        };
      }
      if (n.name === '国家电网常用字母和字符') {
        return {
          ...n,
          iconFamily: iconConfig.dianwang.iconFamily,
          list: iconfontConfig(iconConfig.dianwang).map((item: any) => {
            return {
              ...item,
              data: { ...item.data, ...primitivesLayout },
            };
          }),
        };
      }
      return n;
    });
    setAssetList(array);
  };
  // const onFetchOptions = async () => {
  // let deviceList = [], // 设备信息
  // listTag = []; // 点位列表
  // setLoading(true);
  // const [res, res1] = await Promise.all([
  // getDeviceInfoByStationDeptNums({ deptNums: [props?.state?.deptNum || null] }),
  // listTagType(),
  // ]);
  // setLoading(false);
  // if (res?.statusCode === HttpCode.SUCCESS) deviceList = res.data;
  // if (res1?.statusCode === HttpCode.SUCCESS) listTag = res1.data;
  // config.setTianrunObj({ deviceId: deviceList, tagName: listTag, isDraw: true });
  // };
  useEffect(() => {
    onFetchConfig();
    feachFolder();
  }, []);
  // 获取文件夹
  const feachFolder = async () => {
    switch (props.operationType) {
      case OPERATION_TYPE.PRIMITIVES:
        feachPrimtiveList();
        break;
      case OPERATION_TYPE.UNIT:
        feachUnit();
        break;
      case undefined:
        break;
      case OPERATION_TYPE.DIAGRAM: {
        throw new Error('Not implemented yet: OPERATION_TYPE.DIAGRAM case');
      }
    }
  };

  const feachPrimtiveList = async () => {
    setLoading(true);
    const res = await getFolderList({ folderType: 'PRIMITIVES' });
    setLoading(false);
    setPrimtiveActiveKey([]);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setPrimitiveList(res.dataList || []);
    } else {
      setPrimitiveList([]);
      Message.error(res?.message || '获取列表失败');
    }
  };
  const feachUnit = async () => {
    setLoading(true);
    const [res1, res2] = await Promise.all([
      getFolderList({ folderType: 'PRIMITIVES' }),
      getFolderList({ folderType: 'UNIT' }),
    ]);
    setLoading(false);
    setPrimtiveActiveKey([]);
    setUnitActiveKey([]);
    if (res1?.statusCode === HttpCode.SUCCESS) {
      setPrimitiveList(res1.dataList || []);
    } else {
      setPrimitiveList([]);
    }
    if (res2?.statusCode === HttpCode.SUCCESS) {
      setUnitList(res2.dataList || []);
    } else {
      setUnitList([]);
    }
  };

  const newFolder = async () => {
    const res = await NewFolder.show({
      title: '新建',
      name: 'name',
      folderType: FOLDER_TYPE.ADD_FOLDER,
      memberType: props.operationType,
    });
    if ((res as any).index === 1) feachFolder();
  };
  const onHeaderPanel = (panel) => {
    return (
      <div className={'folder_tabpan_header'}>
        <div
          style={{
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
          }}
        >
          <i className={`schemaform icon-wenjianjia`} title={'修改组件'} />{' '}
          <Tooltip title={panel.name}>
            <span>{panel.name}</span>
          </Tooltip>
        </div>
      </div>
    );
  };
  // 文件名
  const onHeader = (folder: { folderName?: any; id?: number }) => {
    return (
      <div className={'folder_tabpan_header'}>
        <div
          style={{
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
          }}
        >
          <i className={`schemaform icon-wenjianjia`} title={'修改组件'} />{' '}
          <Tooltip title={folder.folderName}>
            <span>{folder.folderName}</span>
          </Tooltip>
        </div>
        <div className={'folder_tabpan_header_icons'}>
          <Tooltip title="创建组件">
            <i
              className={`schemaform icon-xinjianmulu`}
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
      </div>
    );
  };

  // 创建组件
  const createComponents = async (folder) => {
    if (config?.topology?.store.data.pens.length) {
      const obj = await Alert.show('当前工作将不被保存，继续执行此操作？');
      if ((obj as any).index === 0) return;
    }
    for (const item of config.topology?.store?.data?.pens || []) {
      item.locked = 0;
      config.topology?.delete(config.topology?.store?.data?.pens || [], true);
    }
    config.topology?.clear();
    config.topology?.render(Infinity);
    history.push({
      pathname: history.location.pathname,
      query: {
        folderType: FOLDER_TYPE.ADD_CUSTOM,
        memberType: props?.operationType || '',
        parentId: folder?.id || '',
      },
    });
  };
  // 删除文件夹
  const deleteFolder = async (folder) => {
    const params = {
      delIds: [folder.id],
    };
    const res = await delFolderByIds(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      Message.success(`删除成功`);
      feachFolder();
    } else {
      Message.error(res?.message || '删除失败');
    }
  };
  // 删除组合组件
  const deleteCutom = async (folder) => {
    const params = {
      delIds: [folder.id],
    };
    const res = await delMemberByIds(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      feachFolder();
    } else {
      Message.error(res?.message || '删除失败');
    }
  };
  // 修改组件
  const modifyComponents = async (
    folder: { id: any },
    member: { pens: string },
    key: 'view' | 'modify',
  ) => {
    if (config?.topology?.store.data.pens.length) {
      const obj = await Alert.show('当前工作将不被保存，继续执行此操作？');
      if ((obj as any).index === 0) return;
    }
    for (const item of config.topology?.store?.data?.pens || []) {
      item.locked = 0;
      config.topology?.delete(config.topology?.store?.data?.pens || [], true);
    }
    config.topology?.clear();
    setTimeout(() => {
      config.topology?.scale(1);
      config.topology?.addPens(JSON.parse(member.pens));
      // config.topology?.lock(1);
      config.topology?.render(Infinity);
    }, 100);
    if (key === 'modify') {
      history.push({
        pathname: history.location.pathname,
        query: {
          folderType: FOLDER_TYPE.EDIT_CUSTOM,
          memberType: props?.operationType || '',
          parentId: folder?.id || '',
        },
      });
    } else {
      history.push({
        pathname: history.location.pathname,
      });
    }
  };
  // 切换面板的回调
  const collapseUnitChange = async (folder, keys, memberType = 'PRIMITIVES') => {
    setUnitActiveKey(keys);
    if (!keys.includes(String(folder.id))) return;
    const fold = unitList.find((item) => item.id === folder.id && !(item?.dataList?.length > 0));
    if (fold) feachMemberList(memberType, fold);
  };
  const collapsePrimtiveChange = async (folder, keys, memberType = 'PRIMITIVES') => {
    setPrimtiveActiveKey(keys);
    if (!keys.includes(String(folder.id))) return;
    const fold = primitiveList.find(
      (item) => item.id === folder.id && !(item?.dataList?.length > 0),
    );
    if (fold) feachMemberList(memberType, fold);
  };
  const feachMemberList = async (memberType, fold) => {
    setLoading(true);
    const res = await memberList({ memberType, parentId: fold.id });
    setLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      switch (memberType) {
        case OPERATION_TYPE.PRIMITIVES:
          const prList = primitiveList.map((item) => {
            if (item.id === fold.id) {
              item.dataList = res?.dataList || [];
            }
            return item;
          });
          setPrimitiveList(prList);
          break;
        case OPERATION_TYPE.UNIT:
          const unList = unitList.map((item) => {
            if (item.id === fold.id) {
              item.dataList = res?.dataList || [];
            }
            return item;
          });
          setUnitList(unList);
          break;
        case undefined:
          break;
      }
    }
  };
  return (
    <Spin spinning={loading} wrapperClassName={styles.tabs_spin}>
      {props.operationType === 'PRIMITIVES' ? (
        <Tabs defaultActiveKey="1" className={styles.baseTabs}>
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
                      <i
                        className={`iconfont ${isExpand ? 'icon-angle-down' : 'icon-angle-right'}`}
                      />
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
                                  className={`${n.iconFamily ?? m.iconFamily ?? 'iconfont'} ${
                                    n.icon
                                  }`}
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
          <TabPane tab={`我的图元`} key="2">
            <div className={styles.cutom_tabPane}>
              <div className={styles.cutom_tabPane_new_folder} onClick={newFolder}>
                <span>新建文件夹</span>
                <PlusSquareOutlined />
              </div>
              {primitiveList.map((n) => {
                return (
                  <Collapse
                    key={n.id}
                    ghost
                    expandIconPosition="right"
                    onChange={(e) => collapsePrimtiveChange(n, e, 'PRIMITIVES')}
                    activeKey={primtiveActiveKey}
                  >
                    <Panel header={onHeader(n)} key={n.id} className={styles.my_panel}>
                      <div className={styles.cutom_tabPane_group_list}>
                        {n?.dataList?.map((m) => {
                          return (
                            <div
                              key={`Panel-${m.id}`}
                              className={styles.cutom_tabPane_group_list_item}
                              {...dragEventResolve(m)}
                            >
                              <div className={styles.cutom_tabPane_group_list_item_container}>
                                <img
                                  className={styles.cutom_tabPane_group_list_item_container_img}
                                  src={imageUrlPrefix(m.fileId)}
                                />
                              </div>
                              <div className={styles.cutom_tabPane_group_list_item_icons}>
                                <Tooltip title="查看组件">
                                  <EyeOutlined
                                    style={{ paddingLeft: '5px' }}
                                    onClick={(e: { stopPropagation: () => void }) => {
                                      modifyComponents(n, m, 'view');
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
                                      modifyComponents(n, m, 'modify');
                                    }}
                                  />
                                </Tooltip>
                                <Tooltip title="删除组件">
                                  <Popconfirm
                                    placement="rightTop"
                                    title="确定删除吗？"
                                    onConfirm={() => {
                                      deleteCutom(m);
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
      ) : (
        <Tabs defaultActiveKey="1" className={styles.baseTabs}>
          <TabPane tab="我的图元" key="1">
            <div className={styles.ly_left_render}>
              {assetList.map((n) => {
                return (
                  <Collapse key={n.id} ghost expandIconPosition="right">
                    <Panel header={onHeaderPanel(n)} key={n.id} className={styles.my_panel}>
                      <div className={styles.cutom_tabPane_group_list}>
                        {n?.list?.map((m) => {
                          return (
                            <div
                              key={m.icon}
                              // @ts-ignore
                              {...dragEventResolve(m)}
                              className={styles.ly_left_render_group_list_item}
                            >
                              <i
                                className={`${m.iconFamily ?? m.iconFamily ?? 'iconfont'} ${
                                  m.icon
                                }`}
                                title={m.name}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </Panel>
                  </Collapse>
                );
              })}
              {primitiveList.map((n) => {
                return (
                  <Collapse
                    key={n.id}
                    ghost
                    expandIconPosition="right"
                    onChange={(e) => collapsePrimtiveChange(n, e, 'PRIMITIVES')}
                    activeKey={primtiveActiveKey}
                  >
                    <Panel header={onHeader(n)} key={n.id} className={styles.my_panel}>
                      <div className={styles.cutom_tabPane_group_list}>
                        {n?.dataList?.map((m) => {
                          return (
                            <div
                              key={`Panel-${m.id}`}
                              className={styles.cutom_tabPane_group_list_primtiveItem}
                              {...dragEventResolve(m)}
                            >
                              <div
                                className={styles.cutom_tabPane_group_list_primtiveItem_container}
                              >
                                <img
                                  className={
                                    styles.cutom_tabPane_group_list_primtiveItem_container_img
                                  }
                                  src={imageUrlPrefix(m.fileId)}
                                />
                              </div>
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
          <TabPane tab={`我的单元`} key="2">
            <div className={styles.cutom_tabPane}>
              <div className={styles.cutom_tabPane_new_folder} onClick={newFolder}>
                <span>新建文件夹</span>
                <PlusSquareOutlined />
              </div>
              {unitList.map((n) => {
                return (
                  <Collapse
                    key={n.id}
                    ghost
                    expandIconPosition="right"
                    onChange={(e) => collapseUnitChange(n, e, 'UNIT')}
                    activeKey={unitActiveKey}
                  >
                    <Panel header={onHeader(n)} key={n.id} className={styles.my_panel}>
                      <div className={styles.cutom_tabPane_group_list}>
                        {n?.dataList?.map((m) => {
                          return (
                            <div
                              key={`Panel-${m.id}`}
                              className={styles.cutom_tabPane_group_list_item}
                              {...dragEventResolve(m)}
                            >
                              <div className={styles.cutom_tabPane_group_list_item_container}>
                                <img
                                  className={styles.cutom_tabPane_group_list_item_container_img}
                                  src={imageUrlPrefix(m.fileId)}
                                />
                              </div>
                              <div className={styles.cutom_tabPane_group_list_item_icons}>
                                <Tooltip title="查看组件">
                                  <EyeOutlined
                                    style={{ paddingLeft: '5px' }}
                                    onClick={(e: { stopPropagation: () => void }) => {
                                      modifyComponents(n, m, 'view');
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
                                      modifyComponents(n, m, 'modify');
                                    }}
                                  />
                                </Tooltip>
                                <Tooltip title="删除组件">
                                  <Popconfirm
                                    placement="rightTop"
                                    title="确定删除吗？"
                                    onConfirm={() => {
                                      deleteCutom(m);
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
      )}
    </Spin>
  );
}

export default forwardRef(CandyLeftConfig);
