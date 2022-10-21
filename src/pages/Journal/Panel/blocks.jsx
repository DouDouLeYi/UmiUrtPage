import { CloseOutlined } from '#/utils/antdIcons';
import { PAGE_TYPE } from '@/pages/Journal/helper';
import { directionArr, getContainer, resizeState } from '@/pages/Journal/Panel/helper';
import styles from '@/pages/Journal/Panel/index.less';
import React, { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';

const DRAG_TYPE = 'JournalType';
export default function Blocks({ data, index, moveRow, pageType, onDelete }) {
  const ref = useRef(null);
  const [{ isOver }, drop] = useDrop({
    accept: DRAG_TYPE,
    hover: (item) => {
      // 这里用节流可能会导致拖动排序不灵敏
      if (!ref.current) return;
      let dragIndex = item.index;
      let hoverIndex = index;
      if (dragIndex === hoverIndex) return; // 如果回到自己的坑，那就什么都不做
      moveRow(dragIndex, hoverIndex); // 调用传入的方法完成交换
      item.index = hoverIndex; // 将当前当前移动到Box的index赋值给当前拖动的box，不然会出现两个盒子疯狂抖动！
    },
    collect: (monitor) => {
      return {
        isOver: monitor.isOver(),
      };
    },
  });
  const [, drag] = useDrag({
    canDrag: () => {
      return !resizeState.item;
    },
    item: { type: DRAG_TYPE, index },
  });
  return (
    <div
      ref={drag(drop(ref))}
      className={`${styles.item} ${pageType === PAGE_TYPE.EDIT ? styles.edit : ''}`}
      style={{
        width: data.width,
        opacity: isOver ? 0.5 : 1,
        height: data.height,
      }}
    >
      <div className={`${styles.item_content}`}>
        <div>{data.name}</div>
        {pageType === PAGE_TYPE.EDIT ? (
          <>
            <BlockResizer refCurrent={ref} index={index} data={data} />
            <CloseOutlined className={styles.deleteIcon} onClick={() => onDelete(index)} />
          </>
        ) : (
          ''
        )}
      </div>
    </div>
  );
}

function BlockResizer({ refCurrent, index, data }) {
  const onMouseDown = (e, direction) => {
    e.stopPropagation();
    // const store = config.getStore();
    resizeState.isResize = true;
    resizeState.index = index;
    resizeState.item = data;
    resizeState.startX = e.clientX;
    resizeState.startY = e.clientY;
    resizeState.direction = direction;
    resizeState.ref = refCurrent;
    // resizeState.current = store.getIndex();
    resizeState.currentTarget = e.nativeEvent.target;
    const curDiv = resizeState.ref?.current;
    const container = getContainer();
    if (!container) {
      return;
    }

    if (curDiv) {
      const containerRect = container.getBoundingClientRect();
      const scale = 1;
      const centerX = curDiv.offsetLeft + curDiv.offsetWidth / 2;
      const centerY = curDiv.offsetTop + curDiv.offsetHeight / 2;
      const poffsetLeft =
        resizeState.currentTarget.getBoundingClientRect().left - containerRect.left;
      const poffsetTop = resizeState.currentTarget.getBoundingClientRect().top - containerRect.top;
      //   //点相对于画布位置 未缩放
      const curPosition = {
        x: poffsetLeft / scale,
        y: poffsetTop / scale,
      };
      // console.log(resizeState,'resizeState');
      resizeState.symmetricPoint = {
        x: centerX - (curPosition.x - centerX),
        y: centerY - (curPosition.y - centerY),
      };
      resizeState.curPosition = curPosition;
    }
  };
  const resizerMouseUp = () => {
    resizeState.item = null;
    // const store = config.getStore();
    if (resizeState.current) {
      // const endindex = store.getIndex();
      // store
      //   .getStoreList()
      //   .splice(resizeState.current, endindex - resizeState.current);
      // store.setIndex(resizeState.current);
    }
    resizeState.current = 0;
  };
  return (
    <>
      {directionArr.map((direction) => {
        return (
          <div
            key={direction}
            point={direction}
            className={styles.resizePoint}
            onMouseDown={(e) => {
              onMouseDown(e, direction);
            }}
            onMouseUp={(e) => {
              resizerMouseUp(e);
            }}
          />
        );
      })}
    </>
  );
}
