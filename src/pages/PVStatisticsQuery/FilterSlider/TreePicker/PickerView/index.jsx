import React from 'react';
import styles from './index.less';
import { Spin, Tree, Input, Button } from 'antd';
import { useTRState } from '#/utils/trHooks';
import TRDefault from '#/components/TRTheme/TRDefault';
import { useUpdateEffect } from 'ahooks';

export default function PickerView(props) {
  const {
    loading,
    errMsg = '',
    isTemporary = false,
    dataList = [],
    dataObj = {},
    classTag,
    canObj = {},
    filterObj,
    sourceTag,
    selectTag,
    selectTreeTag,
    setFilterObj,
  } = props;
  const [state, setState] = useTRState({
    deviceNumber: Object.values(dataObj).filter((n) => n.assetnum).length ?? 0,
    filterList: [],
    search_text: '',
  });
  useUpdateEffect(() => {
    let num = Object.values(dataObj).filter((n) => n.assetnum).length ?? 0;
    setState({
      deviceNumber: num,
    });
  }, [dataObj]);
  useUpdateEffect(() => {
    if (state.search_text.length > 0) {
      let sId = [];
      Object.values(dataObj).forEach((m) => {
        if (m.title.includes(state.search_text)) {
          sId = [...sId, ...m.links, ...m.child];
        }
      });
      sId = _.uniq(sId);

      let array = Object.values(dataObj).filter((n) => sId.includes(n.cId));
      const roots = array.filter((m) => array.filter((n) => n.cId === m.pId).length == 0);
      setState({
        filterList: convertArrayToTree(roots, array),
      });
    }
    setFilterObj &&
      setFilterObj({
        [classTag]: {
          ...(filterObj?.[classTag] ?? {}),
          [sourceTag]: {
            [selectTreeTag]: [],
            [selectTag]: [],
          },
        },
      });
  }, [state.search_text]);
  if (loading) {
    return (
      <div className={styles.container_warp} style={{ paddingTop: '35px' }}>
        <Spin spinning size={'small'} />
      </div>
    );
  }
  if (errMsg.length > 0 || dataList.length === 0) {
    return (
      <div className={styles.container_warp}>
        <TRDefault type={'emptysm'} message={errMsg.length > 0 ? errMsg : '暂无数据'} />
      </div>
    );
  }
  const filterList = state.search_text.length > 0 ? state.filterList : dataList;
  return (
    <div className={styles.container}>
      <div className={styles.container_search}>
        <Input.Search
          allowClear={true}
          placeholder={'请输入关键字'}
          onSearch={(e) => {
            setState({
              search_text: e,
            });
          }}
        />
      </div>
      <div className={styles.container_content}>
        {filterList.length > 0 ? (
          <Tree
            checkable
            blockNode
            height={205}
            selectable={false}
            checkedKeys={filterObj?.[classTag]?.[sourceTag]?.[selectTreeTag] ?? []}
            onCheck={(checked) => {
              setFilterObj &&
                setFilterObj({
                  [classTag]: {
                    ...(filterObj?.[classTag] ?? {}),
                    [sourceTag]: {
                      [selectTreeTag]: checked,
                      [selectTag]: checked.filter((m) => canObj[m]),
                    },
                  },
                });
            }}
            treeData={filterList}
          />
        ) : (
          <TRDefault message={'暂无数据'} type={'emptysm'} />
        )}
      </div>
      <div className={styles.container_footer}>
        <div>{`已选${(filterObj?.[classTag]?.[sourceTag]?.[selectTag] ?? []).length}/共${
          state.deviceNumber
        }`}</div>
        {isTemporary ? (
          <Button ghost type={'primary'}>
            确定
          </Button>
        ) : null}
      </div>
    </div>
  );
}

const convertArrayToTree = (array, dataList) => {
  return array.map((m) => {
    let li = dataList.filter((n) => n.pId === m.cId);
    if (li.length > 0) {
      li = convertArrayToTree(li, dataList);
    }
    return { ...m, children: li };
  });
};
