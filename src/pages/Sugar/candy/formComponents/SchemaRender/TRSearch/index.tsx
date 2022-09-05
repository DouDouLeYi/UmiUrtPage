import { Input } from 'antd';
import type { Iprops } from '../../helper';
import BaseComponent from '../BaseComponent';
import _ from 'lodash';
import styles from '../../index.less';
import emitter from '#/utils/events.js';

const { Search } = Input;

const SearchComp = (props: Iprops) => {
  const { otherAttribute = {}, label, onChange, value } = props;

  const _handleChange = (e) => {
    onChange?.(e.target.value);
  };
  const onSearch = (value) => {
    emitter.emit('serachParts', props?.otherAttribute?.emitId, value);
  };
  return (
    <div className={styles.dis_input}>
      <Search
        size={'small'}
        placeholder={otherAttribute?.placeholder ?? `请输入${label}`}
        value={value}
        onChange={_handleChange}
        onSearch={onSearch}
        style={otherAttribute?.styles ?? {}}
        {...otherAttribute}
      />
    </div>
  );
};

// form 表单包裹组件
const TRSearch = (props) => {
  return (
    <BaseComponent {...props}>
      <SearchComp {...props} />
    </BaseComponent>
  );
};
export default TRSearch;
