const Product = require("../models/product.model");

module.exports.getProducts = async (carts) => {
  const listCart = carts.products;
  if (listCart) {
    for (let item of listCart) {
      const product = await Product.findOne({
        _id: item.product_id,
      });
      item.thumbnail = product.thumbnail;
      item.title = product.title;
      item.price = product.price;
      item.slug = product.slug;
      item.totalPrice = Number(product.price) * item.quantity;
      item.maxQuantity = product.stock;
      item.discountPercentage = product.discountPercentage;
    }

    listCart.totalCart = listCart.reduce((total, item) => {
      return item.totalPrice + total;
    }, 0);
  }

  return listCart;
};
