import React, { Fragment, useEffect } from 'react';
import { Select, Checkbox, Input, Empty } from 'antd';
import { CaretDownOutlined } from '#/utils/antdIcons';
import styles from './index.less';
import { ImageRes } from '@/assets/img/control/index';
import { useSetState } from 'ahooks';
const { Search } = Input;
import _ from 'lodash';

interface IProps {
  value: any;
  options: any[];
  style: object;
  selectName: string;
  selectKey: string;
  showSearch: boolean;
  onChange: (value: any) => void;
}

function MulSelect(props: IProps) {
  const { onChange, value, options, selectName, selectKey, showSearch } = props;

  const [state, setState] = useSetState({
    searchText: '',
    isArrList: true,
    value: props.value,
  });

  useEffect(() => {
    setState({ value: props.value });
    onSearch('');
  }, [options]);

  let all = state.value;
  if (options.length && (state.value.length === options.length || state.value === 'all')) {
    all = [selectName];
  }
  const onSearch = (value: string) => {
    setState({ searchText: value });
    const isArr = options.filter((n) => n.name.includes(value));

    if (isArr && isArr.length > 0) {
      setState({ isArrList: true });
    } else {
      setState({ isArrList: false });
    }
  };

  const treeCheckOptions = {};
  const filterArray = showSearch
    ? options.filter((n) => n.name.includes(state.searchText))
    : options;

  const filterCheckArray = filterArray.filter((n) => state.value.includes(n.id));
  if (filterCheckArray.length > 0 && filterCheckArray.length != filterArray.length) {
    treeCheckOptions.indeterminate = true;
  }
  const treeCheck = filterCheckArray.length > 0 && filterCheckArray.length == filterArray.length;
  return (
    <Select
      mode="multiple"
      maxTagCount={2}
      dropdownClassName={styles.dropdown}
      suffixIcon={<CaretDownOutlined />}
      dropdownRender={() => {
        return (
          <section data-dropdown-render={selectKey}>
            {(options.length && (
              <Fragment>
                {showSearch && (
                  <Search
                    onSearch={onSearch}
                    // onChange={(e) => {
                    //   setState({ searchText: e.target.value });
                    // }}
                    style={{ marginTop: '10px' }}
                  />
                )}
                {state.isArrList ? (
                  <Fragment>
                    <Checkbox
                      indeterminate={
                        showSearch
                          ? treeCheckOptions.indeterminate
                          : value.length !== 0 && value.length !== options.length
                      }
                      onChange={() => {
                        if (showSearch) {
                          const valueRe = _.cloneDeep(state.value);
                          if (treeCheck) {
                            _.pullAll(
                              valueRe,
                              filterCheckArray.map((n) => n.id),
                            );
                            setState({ value: valueRe });
                            onChange(valueRe);
                          } else {
                            const fvalue = [...valueRe, ...filterArray.map((n) => n.id)];
                            setState({ value: _.uniq(fvalue) });
                            onChange(_.uniq(fvalue));
                          }
                        } else {
                          onChange(
                            value.length !== options.length
                              ? options.map((item) => item.value)
                              : [],
                          );
                        }
                      }}
                      checked={showSearch ? treeCheck : value.length === options.length}
                    >
                      全选
                    </Checkbox>
                    <Checkbox.Group
                      value={showSearch ? filterCheckArray.map((i) => i.id) : value}
                      onChange={(val) => {
                        if (showSearch) {
                          const cloneData = _.cloneDeep(state.value);
                          const pullValue = filterCheckArray.filter((n) => !val.includes(n.id));
                          if (pullValue.length > 0) {
                            _.pullAll(
                              cloneData,
                              pullValue.map((n) => n.id),
                            );
                            setState({ value: cloneData });
                            onChange(cloneData);
                          } else {
                            const fValue = _.uniq([...cloneData, ...val]);
                            setState({ value: fValue });
                            onChange(fValue);
                          }
                        } else {
                          onChange(val);
                        }
                      }}
                    >
                      {filterArray.map((c) => {
                        return (
                          <Checkbox value={c.value} key={c.value}>
                            <div className={styles.label}>
                              {c.label}
                              {c.phone && (
                                <span className={styles.phone}>
                                  <img src={ImageRes.icon_phone} />
                                  {c.phone}
                                </span>
                              )}
                            </div>
                          </Checkbox>
                        );
                      })}
                    </Checkbox.Group>
                  </Fragment>
                ) : (
                  <Empty description="暂无数据" />
                )}
              </Fragment>
            )) ||
              ''}
          </section>
        );
      }}
      showArrow
      {...props}
      value={all}
      data-all={state.value.length === options.length}
      onChange={(v) => {
        onChange(v);
      }}
    />
  );
}

export default MulSelect;
