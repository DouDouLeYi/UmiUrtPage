class CarouselClass {
  constructor() {
    this.isShow = false;
  }

  /**
   * 是否展示矩阵弹框轮播
   * 超出一页展示
   * 点击单个风机不展示
   * 集电线路不展示
   *
   * @param isShow
   */
  _onChangeShow = (isShow = false, callback) => {
    this.isShow = isShow;
    callback && callback();
  };
}

CarouselClass.getInstance = (function () {
  let instance;
  return function () {
    instance = instance ? instance : new CarouselClass();
    return instance;
  };
})();

export const carouselClass = CarouselClass.getInstance();
