import React from 'react';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import emitter from '#/utils/events';
import styles from '@/pages/Sugar/candy/components/index.less';
import { useStaticState, useTRState } from '#/utils/trHooks';
import pLoading from '#/components/PLoading';
import { imageUrlPrefix } from '@/utils/utils';
import { BasisPanel } from './BasisBoard';
import {
  delFolderByIds,
  getFolderList,
  delMemberByIds,
  memberList,
  addOrUpdate,
  memberAddOrUpdate,
} from '@/services/sugar.js';
import { HttpCode } from '#/utils/contacts';
import {
  DeleteOutlined,
  PlusSquareOutlined,
  EditOutlined,
  FormOutlined,
  EyeOutlined,
} from '#/utils/antdIcons';
import { useDebounceFn } from 'ahooks';
import NewFolder from '@/pages/Sugar/candy/components/newFolder';
import { fileTempData, saveFileTempData } from '@/pages/Sugar/helper';
import type { UserConfig } from '@/pages/Sugar/config';
import message from '#/components/Message';
import { Popconfirm, Spin, Tooltip, Popover } from 'antd';
import { dragEventResolve } from '@/pages/Sugar/candy/core/crossDrag';
import { Candy } from '@/pages/Sugar/candy/core/assembly';
import type { Pen, Topology } from '@topology/core';
import { deepClone } from '@topology/core';
import _ from 'lodash';
import { dataURLtoFile } from '@/pages/Sugar/candy/components/Header/helper';
import { formatPadding, isShowChild, renderPenRaw, renderPen } from '@topology/core';

interface CategoryItemProps {
  title: string;
  value: string;
  children: CategoryItemProps[];
}

interface PrimitivesOrUnitBasisBoardProps {
  code: OPERATION_TYPE.PRIMITIVES | OPERATION_TYPE.UNIT;
  categoryList: CategoryItemProps[];
  isEdit: boolean;
  hasBasis: boolean;
  config: UserConfig;
  operationType: OPERATION_TYPE;
  onChangeActiveKey: () => void;
}
function PrimitivesOrUnitBasisBoard(props: PrimitivesOrUnitBasisBoardProps) {
  const { code, isEdit, config } = props;
  const staticState = useStaticState({
    parentId: -1,
  });
  const [state, setState] = useTRState({
    isLoading: true,
    expandObj: {},
    dataList: [],
    memberObj: {},
  });
  const [visiblePopover, setVisiblePopover] = React.useState({});
  const MEMBER_TITLE = {
    [OPERATION_TYPE.PRIMITIVES]: '图元',
    [OPERATION_TYPE.UNIT]: '单元',
  };
  React.useEffect(() => {
    emitter.addListener('TRMemberSave', onMemberSave);
    onFetchFolderData(true);
    return () => {
      emitter.removeListener('TRMemberSave', onMemberSave);
    };
  }, []);
  const onMemberSave = async () => {
    // @ts-ignore
    if (fileTempData?.code !== code || fileTempData?.parentId !== staticState.parentId) return;
    NewFolder.show({
      title: MEMBER_TITLE?.[props.operationType] ?? '图元',
      name: 'memberName',
      // @ts-ignore
      memberName: fileTempData?.memberObj?.memberName ?? '',
      callBackFn: onMemberSaveCBFn,
    });
  };
  const onMemberSaveCBFn = async (data) => {
    pLoading.show('请求中...');
    const pens: Pen[] = config.topology?.store?.data?.pens || [];
    const newPens = deepClone(pens).map((item) => {
      if (item.name === 'line') return { ..._.omit(item, ['calculative']), activeTab: false };
      return { ..._.omit(item, ['calculative', 'attributeList']), activeTab: true };
    });
    // @ts-ignore
    const blob = toTRPng(config.topology); //toPng
    // pLoading.dismiss();
    // return;
    const file = dataURLtoFile(blob, `${data?.memberName ?? '组件'}.png`);
    const formData = new window.FormData();
    formData.append('file', file);
    formData.append('pens', JSON.stringify(newPens));
    formData.append('memberName', data.memberName);
    formData.append('memberType', code);
    // @ts-ignore
    formData.append('parentId', fileTempData?.parentId ?? -1);
    // @ts-ignore
    if (fileTempData?.memberObj?.id) {
      // @ts-ignore
      formData.append('id', fileTempData?.memberObj?.id);
    }
    const res = await memberAddOrUpdate(formData);
    config.isOtherSave = true;
    pLoading.dismiss();
    if (res?.statusCode === HttpCode.SUCCESS) {
      emitter.emit('CancelNewFolder');
      // @ts-ignore
      onFetchMemberList(fileTempData?.parentId);
      saveFileTempData(undefined);
      emitter.emit('TRQuitStuitState');
      config.topology?.delete(config.topology?.store?.data?.pens || [], true);
      config.topology?.render();
      message.success('保存成功');
      setTimeout(() => {
        config.isOtherSave = false;
      }, 500);
    } else {
      message.error(res?.message ?? '保存失败');
    }
  };
  const onFetchFolderData = async (isFist = false) => {
    setState({ isLoading: true });
    const res = await getFolderList({ folderType: code });
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({ dataList: res.dataList ?? [], isLoading: false });
      if (isFist && res.dataList[0].id) {
        onFetchMemberList(res.dataList[0].id, { expandObj: { [res.dataList[0].id]: true } });
      }
    } else {
      setState({ isLoading: false });
      message.error(res?.message ?? '请求失败');
    }
  };
  const onCreatFolder = useDebounceFn(
    (obj = {}) => {
      NewFolder.show({
        title: obj.id ? '修改文件夹' : '新建文件夹',
        name: 'folderName',
        callBackFn: onCreatFolderCBFn,
        ...obj,
      });
    },
    { leading: true, trailing: false },
  );
  const onCreatFolderCBFn = (data) => {
    onAddOrUpdateFile(data);
    // emitter.emit('TRMemberSave');
  };
  const onAddOrUpdateFile = async (param) => {
    pLoading.show('请求中...');
    const res = await addOrUpdate({ ...param, folderType: code });
    pLoading.dismiss();
    if (res?.statusCode === HttpCode.SUCCESS) {
      emitter.emit('CancelNewFolder');
      message.success(param.id ? '修改成功' : '新建成功');
      onFetchFolderData();
    } else {
      message.error(res?.message ?? (param.id ? '修改失败' : '新建失败'));
    }
  };
  const deleteFolder = async (delIds, parentId, memberId) => {
    const res = parentId ? await delMemberByIds({ delIds }) : await delFolderByIds({ delIds });
    if (res?.statusCode === HttpCode.SUCCESS) {
      config.isOtherSave = true;
      message.success('删除成功');
      if (memberId === fileTempData?.memberObj?.id) {
        config.topology?.delete(config.topology?.store?.data?.pens || [], true);
        config.topology?.clear();
        saveFileTempData(undefined);
        emitter.emit('TRQuitStuitState');
        setTimeout(() => {
          config.isOtherSave = false;
        }, 500);
      }
      if (parentId) {
        onFetchMemberList(parentId, undefined);
      } else {
        // @ts-ignore
        onFetchFolderData();
      }
    } else {
      message.error(res?.message ?? '删除失败');
    }
  };
  const onFetchMemberList = async (
    parentId: string | number,
    other: { expandObj: any } | undefined,
  ) => {
    setState({ isLoading: true });
    const res = await memberList({ memberType: code, parentId });
    if (res?.statusCode === HttpCode.SUCCESS) {
      const obj = state.memberObj;
      obj[parentId] = res.dataList ?? [];
      setState({ isLoading: false, ...other, memberObj: obj });
      if (_.includes([OPERATION_TYPE.PRIMITIVES], code)) {
        const devicesInFolder = _.map(res?.dataList ?? [], (m) => {
          return { deviceName: m.deviceName, id: m.id };
        });
        saveFileTempData({
          devicesInFolder: {
            ...(fileTempData?.devicesInFolder ?? {}),
            ...{ [parentId]: devicesInFolder },
          },
        });
        emitter.emit('TRQuitStuitState');
      }
    } else {
      setState({ isLoading: false });
      message.error(res?.message ?? '获取组件失败');
    }
  };
  const onCreateOrUpdateMember = async (parentId, member, type: 'add' | 'edit') => {
    if (config.topology?.hasView() && !_.isEmpty(fileTempData)) {
      return message.info(`此${MEMBER_TITLE?.[props.operationType] ?? '组件'}正在编辑状态！`);
    }
    config.isOtherSave = true;
    config.topology?.delete(config.topology?.store?.data?.pens || [], true);
    // config.topology?.clear();
    setTimeout(() => {
      config.isOtherSave = false;
    }, 500);
    setTimeout(() => {
      if (type === 'edit') {
        config.topology?.addPens(deepClone(JSON.parse(member.pens)));
        config.topology?.centerView();
      }
      config.topology?.render();
    }, 200);
    staticState.parentId = parentId;
    saveFileTempData({
      code,
      parentId,
      memberObj: type === 'edit' ? member : undefined,
    });
    emitter.emit('TRQuitStuitState');
    if (type === 'add') {
      props?.onChangeActiveKey();
      onFetchMemberList(member.id, { expandObj: { [member.id]: true } });
    }
  };
  // 图片详情
  const imageContent = (member) => {
    return (
      <div className="image_popover">
        <div className="image_content">
          <img
            className="image_content_img"
            draggable="false"
            src={imageUrlPrefix(member.fileId)}
          />
        </div>
        <div className="image_content_name">{member.memberName}</div>
      </div>
    );
  };
  const handleVisibleChange = (newVisible, memberId) => {
    setVisiblePopover({ ...visiblePopover, [memberId]: newVisible });
  };
  return (
    <Spin spinning={state.isLoading}>
      {props.hasBasis ? (
        <BasisPanel
          assetList={Candy}
          expandObj={undefined}
          onExpandClick={null}
          dragEventMethod={null}
        />
      ) : null}
      <div className={styles.ly_left_render}>
        {isEdit ? (
          <div
            className={styles.custom_tabPane_new_folder}
            onClick={() => {
              onCreatFolder.run();
            }}
          >
            <span>新建文件夹</span>
            <PlusSquareOutlined />
          </div>
        ) : null}
        {state.dataList.map((m) => {
          const isExpand = state.expandObj[m.id] ?? false;
          const list = isExpand ? state.memberObj[m.id] ?? [] : [];
          return (
            <div className={styles.ly_left_render_group} key={m.id}>
              <div
                className={styles.ly_left_render_group_header}
                onClick={() => {
                  const ebj = { ...state.expandObj };
                  ebj[m.id] = !(ebj[m.id] ?? false);
                  if (ebj[m.id]) {
                    onFetchMemberList(m.id, { expandObj: ebj });
                  } else {
                    setState({ expandObj: ebj });
                  }
                }}
              >
                <i className={`schemaform icon-wenjianjia`} />
                <Tooltip title={m.folderName} placement="topLeft">
                  <span className={styles.ly_left_render_group_header_title}>{m.folderName}</span>
                </Tooltip>
                {isEdit ? (
                  <div className={styles.ly_left_render_group_header_options}>
                    <Tooltip title="修改文件夹名字">
                      <EditOutlined
                        style={{ paddingLeft: '5px' }}
                        onClick={(e: { stopPropagation: () => void }) => {
                          e.stopPropagation();
                          onCreatFolder.run({
                            id: m.id,
                            folderName: m.folderName,
                            title: '修改文件夹名字',
                          });
                        }}
                      />
                    </Tooltip>
                    <Tooltip title={`创建${MEMBER_TITLE?.[props.operationType] ?? '组件'}`}>
                      <i
                        className={`schemaform icon-xinjianmulu`}
                        style={{
                          paddingLeft: '5px',
                          fontSize: '12px',
                          color: '#1890ff',
                        }}
                        onClick={async (e: { stopPropagation: () => void }) => {
                          e.stopPropagation();
                          // @ts-ignore
                          onCreateOrUpdateMember(m.id, m, 'add');
                        }}
                      />
                    </Tooltip>
                    <Tooltip title="删除文件夹">
                      <Popconfirm
                        placement="rightTop"
                        title="删除后目录下组件将不显示,确定删除吗？"
                        onConfirm={async (e) => {
                          (e as any).stopPropagation();
                          // @ts-ignore
                          deleteFolder([m.id]);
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
                <i className={`iconfont ${isExpand ? 'icon-angle-down' : 'icon-angle-right'}`} />
              </div>
              {isExpand ? (
                <div className={styles.custom_tabPane_group_list}>
                  {list.map((member) => {
                    return (
                      <div
                        key={`Panel-${member.id}`}
                        className={styles.custom_tabPane_group_list_item}
                        id={`member-${member.id}`}
                      >
                        <Tooltip title={member.memberName}>
                          <Popover
                            placement="right"
                            title={''}
                            content={() => imageContent(member)}
                            overlayClassName={styles.imagePopover}
                            destroyTooltipOnHide={true}
                            trigger="contextMenu"
                            visible={visiblePopover?.[member.id] ?? false}
                            onVisibleChange={() => handleVisibleChange(false, member.id)}
                          >
                            <div className={styles.custom_tabPane_group_list_item_container}>
                              <div
                                className={styles.custom_tabPane_group_list_item_container_img}
                                {...(isEdit ? {} : dragEventResolve(member))}
                              >
                                <img
                                  draggable="false"
                                  className={
                                    styles.custom_tabPane_group_list_item_container_img_url
                                  }
                                  src={imageUrlPrefix(member.fileId)}
                                />
                              </div>
                            </div>
                            <div className={styles.custom_tabPane_group_list_item_icons}>
                              {isEdit ? (
                                <>
                                  <Tooltip
                                    title={`查看${MEMBER_TITLE?.[props.operationType] ?? '组件'}`}
                                  >
                                    <EyeOutlined
                                      style={{
                                        color: '#2F80ED',
                                      }}
                                      onClick={() => {
                                        handleVisibleChange(true, member.id);
                                      }}
                                    />
                                  </Tooltip>
                                  <Tooltip
                                    title={`修改${MEMBER_TITLE?.[props.operationType] ?? '组件'}`}
                                  >
                                    <FormOutlined
                                      style={{
                                        paddingLeft: '5px',
                                        color: '#2F80ED',
                                      }}
                                      onClick={() => {
                                        onCreateOrUpdateMember(m.id, member, 'edit');
                                      }}
                                    />
                                  </Tooltip>
                                  <Tooltip
                                    title={`删除${MEMBER_TITLE?.[props.operationType] ?? '组件'}`}
                                  >
                                    <Popconfirm
                                      placement="rightTop"
                                      title="确定删除吗？"
                                      onConfirm={() => {
                                        deleteFolder([member.id], m.id, member.id);
                                      }}
                                      onCancel={(e) => {
                                        (e as any).stopPropagation();
                                      }}
                                      okText="确定"
                                      cancelText="取消"
                                    >
                                      <DeleteOutlined
                                        style={{ paddingLeft: '5px', color: '#2F80ED' }}
                                      />
                                    </Popconfirm>
                                  </Tooltip>
                                </>
                              ) : (
                                <Tooltip
                                  title={`查看${MEMBER_TITLE?.[props.operationType] ?? '组件'}`}
                                >
                                  <EyeOutlined
                                    style={{
                                      color: '#2F80ED',
                                    }}
                                    onClick={() => {
                                      handleVisibleChange(true, member.id);
                                    }}
                                  />
                                </Tooltip>
                              )}
                            </div>
                            <div className={styles.custom_tabPane_group_list_item_memberName}>
                              {member.memberName}
                            </div>
                          </Popover>
                        </Tooltip>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </Spin>
  );
}

export default React.memo(PrimitivesOrUnitBasisBoard);

function toTRPng(topology: Topology) {
  const rect = topology.getRect(topology.store.data.pens);
  const oldRect = deepClone(rect);
  const p = formatPadding(10);
  // @ts-ignore
  oldRect.x -= p[3];
  // @ts-ignore
  oldRect.y -= p[0];
  // @ts-ignore
  oldRect.width += p[3] + p[1];
  // @ts-ignore
  oldRect.height += p[0] + p[2];
  // calcExy(oldRect);
  const canvas = document.createElement('canvas');
  // @ts-ignore
  canvas.width = oldRect.width;
  // @ts-ignore
  canvas.height = oldRect.height;
  const ctx = canvas.getContext('2d');
  // @ts-ignore
  ctx.textBaseline = 'middle'; // 默认垂直居中
  // 绘制背景颜色
  // @ts-ignore
  ctx.save();
  // @ts-ignore
  ctx.fillStyle = '#f4f4f4'; // 背景色
  // @ts-ignore
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // @ts-ignore
  ctx.restore();
  // @ts-ignore
  ctx.translate(-oldRect.x, -oldRect.y);
  for (const pen of topology.store.data.pens) {
    // 不使用 calculative.inView 的原因是，如果 pen 在 view 之外，那么它的 calculative.inView 为 false，但是它的绘制还是需要的
    if (!isShowChild(pen, topology.store) || pen.visible == false) {
      continue;
    }
    // @ts-ignore
    const { active } = pen.calculative;
    // @ts-ignore
    pen.calculative.active = false;
    // @ts-ignore
    if (pen.calculative.img) {
      // @ts-ignore
      renderPenRaw(ctx, pen);
    } else {
      // @ts-ignore
      renderPen(ctx, pen);
    }
    // @ts-ignore
    pen.calculative.active = active;
  }
  return canvas.toDataURL();
}
