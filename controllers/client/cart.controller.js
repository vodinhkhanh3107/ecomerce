const cartModel = require("../../models/cart.model");
const Product = require("../../models/product.model");
const cartHelper = require("../../helpers/cart");
// [GET] /cart/:cartId
module.exports.index = async (req, res) => {
  console.log(req.params);
  if(req.params.cartId){
    // const cart = new cartModel();
    // await cart.save();
  }
  // const carts = await cartModel.findOne({
  //   _id: req.cookies.cartId,
  // });
  // const listCart = await cartHelper.getProducts(carts);

  
  res.json("ok");
};
// [POST] /cart/add/:idProduct
module.exports.add = async (req, res) => {
  console.log(req.params);
  res.json("ok");
  // const idCart = req.cookies.cartId;
  // const idProduct = req.params.productId;
  // const quantity = Number(req.body.quantity);
  // let productInfo = {
  //   product_id: idProduct,
  //   quantity,
  // };

  // const cart = await cartModel.findOne({
  //   _id: idCart,
  // });
  // const productExist = cart.products.find((item) => {
  //   return item.product_id === idProduct;
  // });

  // if (!productExist) {
  //   await cartModel.updateOne(
  //     {
  //       _id: idCart,
  //     },
  //     {
  //       $push: { products: productInfo },
  //     }
  //   );
  // } else {
  //   productInfo.quantity = quantity + productExist.quantity;
  //   await cartModel.updateOne(
  //     {
  //       _id: idCart,
  //       "products.product_id": idProduct,
  //     },

  //     { "products.$.quantity": productInfo.quantity }
  //   );
  // }
  
};

// [GET] /cart/add/:idProduct

module.exports.delete = async (req, res) => {
  const productId = req.params.productId;
  const idCart = req.cookies.cartId;

  await cartModel.updateOne(
    {
      _id: idCart,
    },
    {
      $pull: { products: { product_id: productId } },
    }
  );

  req.flash("success", "Xóa sản phẩm thành công!");
  const back = req.get("Referer");
  res.redirect(back);
};

// [GET] /cart/update/:idProduct/quantity

module.exports.update = async (req, res) => {
  const idCart = req.cookies.cartId;
  const productId = req.params.productId;
  const quantity = Number(req.params.quantity);
  const product = await Product.findOne({
    deleted: false,
    status: "active",
    _id: productId
  })

  if(product.stock < quantity){
    req.flash("error","Số lượng sản phẩm không đủ!");
    const back = req.get("Referer");
    res.redirect(back);
    return;
  }

  const productInfo = {
    product_id: productId,
    quantity
    
  }
  await cartModel.updateOne(
    {
      _id: idCart,
      "products.product_id": productInfo.product_id,
    },

    { "products.$.quantity": productInfo.quantity }
  );

  req.flash("success","Cập nhật giỏ hàng thành công!")
  const back = req.get("Referer");
  res.redirect(back);
};
