import { useTablePipeline, features } from 'ali-react-table';
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
import { Radio } from 'antd';
import cls from 'classnames';

export default function VirtualTable(props) {
  const { dataSource, columns, rowSelection, className, style } = props;
  const pipeline = useTablePipeline({ components: { Radio } })
    .input({ dataSource, columns })
    .primaryKey('id')
    .use(
      features.singleSelect({
        highlightRowWhenSelected: true,
        checkboxPlacement: 'start',
        clickArea: 'row',
        onChange: rowSelection.onChange,
      }),
    );

  return (
    <AntdBaseTable
      {...props}
      style={style}
      className={cls(className, 'dark')}
      {...pipeline.getProps()}
    />
  );
}
