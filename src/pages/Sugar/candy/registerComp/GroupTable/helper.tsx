import type { ColumnProps } from 'antd/es/table';
import TableLine from './components/TableLine';

export type objDataType = {
  id: number;
  company_name: string;
  company_name1: string;
  company_name2: string;
  company_name3: string;
  company_name4: string;
  company_name5: string;
  company_name6: string;
};
export const tempDataSource: objDataType[] = [];

for (let i = 0; i < 10; i++) {
  tempDataSource.push({
    id: i,
    company_name: `aaa${i} 富士山下的你好美 你知道吗 aaa${i} 富士山下的你好美 你知道吗 aaa${i} 富士山下的你好美 你知道吗`,
    company_name1: `aaa${i} index index index index`,
    company_name2: `aaa${i} company index index index`,

    company_name3: `aaa${i} company company index index`,
    company_name4: `aaa${i} company company company index`,
    company_name5: `aaa${i} company company company company`,
    company_name6: `aaa${i} company index index company`,
  });
}

export const tableColumn: (ColumnProps<objDataType> & {
  title: string | React.ReactNode;
  key?: string;
  fixed?: string;
  // render?: ()=> void;
  width?: number | string;
  dataIndex: string;
})[] = [
  {
    title: <TableLine />,
    key: 'id',
    dataIndex: 'id',
    width: 100,
    align: 'left',
  },
  {
    title: '公司',
    dataIndex: 'company_name',
    width: 100,
    align: 'center',
  },
  // {
  //   title: '公司1',
  //   dataIndex: 'company_name1',
  //   width: 200,
  //   align: 'right',
  // },
  //   {
  //     title: '公司2',
  //     dataIndex: 'company_name2',
  //     width: 200,
  //     align: 'center',
  //   },
];
