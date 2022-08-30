import _ from 'lodash';
import styles from './index.less';
import classnames from 'classnames';
import emitter from '#/utils/events.js';
import LedgerDrawer from '@/pages/Sugar/candy/components/ledgerDrawer';

const TRButton = (props) => {
  const { label, otherAttribute = {}, rightIcon, form, field, modalId } = props;
  const onShowModal = () => {
    switch (otherAttribute.type) {
      case 'ledger':
        onLedgerDrawer(otherAttribute);
        break;
      default:
        break;
    }
  };
  const onLedgerDrawer = async (result) => {
    const data = form.getFieldsValue()[modalId][field.name] ?? {};
    const res: any = await LedgerDrawer.show({
      ...data,
      isLedger: true,
      formContext: result?.formContext ?? 'preview',
    });
    if (res.index === 0) return;
    emitter.emit('serachParts', result?.emitId ?? '', '', false);
  };
  return (
    <a
      onClick={onShowModal}
      {...otherAttribute}
      className={rightIcon ? classnames(styles.a_right_parting, styles.a_button) : styles.a_button}
    >
      {label ?? '编辑'}
    </a>
  );
};
export default TRButton;
