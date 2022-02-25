export interface TypesettingProps {
  title: string;
  keyVal: string;
}

export const TypesettingList: TypesettingProps[] = [
  { title: '最大宽度', keyVal: 'width' },
  { title: '间距   ', keyVal: 'space' },
];
interface IDashArr {
  dash: number;
  lineDash: number[];
}
export const dashArr: IDashArr[] = [
  {
    dash: 0,
    lineDash: [],
  },
  {
    dash: 1,
    lineDash: [5, 5],
  },
  {
    dash: 2,
    lineDash: [10, 10],
  },
  {
    dash: 3,
    lineDash: [10, 10, 2, 10],
  },
];
