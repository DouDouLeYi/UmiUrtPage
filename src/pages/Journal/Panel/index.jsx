import { containerDragResolve, PAGE_TYPE } from '@/pages/Journal/helper';
import { Empty } from 'antd';
import { cloneDeep } from 'lodash';
import React from 'react';
import { DndProvider } from 'react-dnd';
import HTML5Backend from 'react-dnd-html5-backend';
import ShowComp from '../registComponents';
import { getContainer, resizeState } from './helper';
import styles from './index.less';

export default function Panel({
  dataList,
  setDataList,
  pageType,
  add,
  onDelete,
  onSelect,
  selectIndex,
}) {
  const onMouseMove = (e) => {
    const { clientX, clientY } = e;
    const { ref, direction, index, item } = resizeState;
    const refCurrent = ref?.current?.getBoundingClientRect();
    if (!item || !refCurrent) {
      return;
    }
    const container = getContainer().getBoundingClientRect();
    switch (direction) {
      case 'r':
        item.width = Math.ceil(((clientX - refCurrent.left) / container.width) * 100) + '%';
        break;
      case 'b':
        item.height = Math.ceil(clientY - refCurrent.top) + 'px';
        break;
    }
    dataList[index] = item;
    setDataList([...dataList]);
  };
  const onMouseUp = () => {
    resizeState.item = null;
  };
  const moveRow = (dragIndex, hoverIndex) => {
    if (pageType === PAGE_TYPE.PREVIEW) {
      return;
    }
    let data = cloneDeep(dataList);
    let temp = data[dragIndex];
    // 交换位置
    data[dragIndex] = data[hoverIndex];
    data[hoverIndex] = temp;
    setDataList(data);
  };
  return (
    <div
      className={styles.container}
      id={'journal-container'}
      onMouseUp={onMouseUp}
      onMouseMove={onMouseMove}
      onClick={() => {
        onSelect(null);
      }}
      {...containerDragResolve(add)}
    >
      {dataList.length ? (
        <DndProvider backend={HTML5Backend}>
          <div className={styles.container_panle}>
            {dataList.map((data, index) => {
              return (
                <ShowComp
                  data={data}
                  key={index}
                  index={index}
                  moveRow={moveRow}
                  pageType={pageType}
                  onDelete={onDelete}
                  onSelect={onSelect}
                  selectIndex={selectIndex}
                />
              );
            })}
          </div>
        </DndProvider>
      ) : (
        <div className={styles.container_empty}>
          <Empty />
        </div>
      )}
    </div>
  );
}
