export const PAGE_TYPE = {
  EDIT: 'edit',
  PREVIEW: 'preview',
};
let currentDrag = null;
export const dragEventResolve = function (item, add) {
  return {
    onDragStart: (ev) => {
      currentDrag = item;
      ev.dataTransfer.setData('Text', ev.target.id);
    },
    onDragEnd: () => {
      currentDrag = null;
    },
    onDoubleClick: () => {
      add();
    },
  };
};

export const containerDragResolve = (add) => {
  return {
    onDragOver: (e) => {
      e.preventDefault();
    },
    onDrop: (e) => {
      e.preventDefault();
      if (currentDrag) {
        add();
      }
      currentDrag = null;
    },
  };
};
