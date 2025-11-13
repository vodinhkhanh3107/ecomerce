const CartModel = require("../../models/cart.model");
const cartHelper = require("../../helpers/cart");
const orderModel = require("../../models/order.model");
// [GET] /checkout
module.exports.index = async (req, res) => {
  
  const carts = await CartModel.findOne({
    _id: req.cookies.cartId,
  });
  const listCart = await cartHelper.getProducts(carts);

  res.render("client/pages/checkout/index", {
    title: "Đặt hàng",
    listCart,
  });
};


// [GET] /checkout/order
module.exports.order = async (req, res) => {
  const cartId = req.cookies.cartId;
  
  const objectOrder = {
    user_id: res.locals.user.id,
    cart_id: cartId,
    userInfo: {},
    products: [],
  };

  const userInfo = {
    fullName: req.body.fullName,
    phone: req.body.phone,
    address: req.body.address,
  };

  objectOrder.userInfo = userInfo;
  const cart = await CartModel.findOne({
    _id: cartId,
  });

  const listCart = await cartHelper.getProducts(cart);
  for (let item of listCart) {
    const product = {
      product_id: item.product_id,
      price: item.price,
      discountPercentage: item.discountPercentage,
      quantity: item.quantity,
    };
    objectOrder.products.push(product);
  }

  const order = new orderModel(objectOrder);

  await CartModel.updateOne({
    _id: cartId
  },{
    products: []
  })



  order.save();
  
  res.redirect("/checkout/success");
};

// [GET] /checkout/success
module.exports.success = async (req, res) => {
  const order = await orderModel.find({
    cart_id: req.cookies.cartId,
  });
  const listCart = await cartHelper.getProducts(order.slice(-1)[0]);
  const userInfo = order.slice(-1)[0].userInfo;
  res.render("client/pages/checkout/checkout-success", {
    title: "Đặt hàng thành công",
    listCart,
    userInfo
  });
};
