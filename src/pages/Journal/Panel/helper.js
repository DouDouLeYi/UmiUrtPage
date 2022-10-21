export const directionArr = ['r', 'b'];
export const resizeState = {
  startX: 0,
  startY: 0,
  item: null,
  index: 0,
  isResize: false,
  direction: 'b',
  ref: null,
  current: 0,
  currentTarget: null,
  symmetricPoint: {
    x: 0,
    y: 0,
  },
  curPosition: {
    x: 0,
    y: 0,
  },
};

export function getContainer() {
  let container = document.querySelector('#journal-container');
  return container;
}
