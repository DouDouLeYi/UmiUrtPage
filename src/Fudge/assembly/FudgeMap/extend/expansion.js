import FudgeMap from '../map';

FudgeMap.prototype.getZoomWithMultiple = function (multiple, ref) {
  const cRef = ref ?? this.current;
  return (
    (((cRef?.offsetHeight ?? 0) * (cRef.offsetWidth ?? 0)) / (835 * 412)) * (multiple || 0.26) + 3
  );
};
FudgeMap.prototype.updateZoomWithCenter = async function (multiple, center = [104.5525, 39]) {
  this.scene?.setZoomAndCenter(this.getZoomWithMultiple(multiple), center);
};
