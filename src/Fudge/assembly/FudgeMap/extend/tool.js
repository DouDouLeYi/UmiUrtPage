import FudgeMap from '../map';

FudgeMap.prototype.handleTool = function (type, obj) {
  if (!this.scene?.loaded) return;
  switch (type) {
    case 'enlarge':
      this.scene?.setZoom(this.scene.getZoom() + 0.2);
      break;
    case 'zoomOut':
      this.scene?.setZoom(this.scene.getZoom() - 0.2);
      break;
    case 'fullscreen':
      break;
    case 'resetZoom':
      const zoom = obj?.zoom ?? this.mapConfig.zoom;
      const center = obj?.center ?? this.mapConfig.center;
      this.scene?.setPitch(obj?.pitch ?? this.mapConfig.pitch ?? 0);
      this.scene?.setRotation(obj?.rotation ?? this.mapConfig?.rotation ?? 0);
      this.scene?.setZoomAndCenter(zoom, center);
      break;
    case 'boxSelection':
      this.scene?.enableBoxSelect(false);
      break;
    case 'onBoxSelection':
      const { data } = obj;
      const width = data[2] - data[0];
      const height = data[3] - data[1];
      const zoomLevel = calculateZoomLevel(width, height);
      this.scene.setZoomAndCenter(zoomLevel, [(data[0] + data[2]) / 2, (data[1] + data[3]) / 2]);
      this.scene.disableBoxSelect();
      break;
  }
};

function calculateZoomLevel(width, height) {
  // 根据具体需求，使用适当的算法来计算缩放级别
  // 以下是一个简单的示例算法，可根据实际情况进行调整
  const maxZoom = 18; // 最大缩放级别
  const minDimension = Math.min(width, height); // 获取宽度和高度中的最小值
  const targetZoom = Math.floor(Math.log2(360 / minDimension)) + 1; // 使用简单的对数算法计算缩放级别

  return Math.min(maxZoom, targetZoom); // 返回最终的缩放级别，不超过最大缩放级别
}
