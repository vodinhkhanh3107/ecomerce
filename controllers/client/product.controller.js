const productCategory = require("../../models/product-category.model");
const Products = require("../../models/product.model");
const getSubCategory = require("../../helpers/getSubCategory");
const alertHelper = require("../../helpers/alert");
// [GET] /products/
module.exports.index = async (req, res) => {
  const {sortBy,sortValue,page} = req.query;
  console.log("Keyword received in backend:", req.query);
  let pagination = {
    currentPage: 1,
    limit: 8,
  }

  
// Lấy ra tất cả sản phẩm 
  const find = {
    deleted: false,
    status: "active",
  };

  if(page){
    pagination.currentPage = Number(page);
    
  }
  const totalProduct = await Products.countDocuments(find);
  pagination.totalProduct = totalProduct;
  pagination.totalPage = totalProduct > pagination.limit ? Math.ceil(totalProduct / pagination.limit) : 1;
  pagination.skip = (pagination.currentPage - 1) * pagination.limit;
  let sort = {}
  if(sortBy && sortValue){
    sort[sortBy] = sortValue;
  }
  const products = await Products.find(find).sort(sort).limit(pagination.limit).skip(pagination.skip);
  // End Lấy ra tất cả sản phẩm 

  // Lấy ra tất cả sản phẩm nổi bật
  const findFeatured = {
    deleted: false,
    status: "active",
    featured: "1",
  };
  const productsFeatured = await Products.find(findFeatured);
  // End Lấy ra tất cả sản phẩm nổi bật
  console.log(pagination)
  res.json({
    code: 200,
    products,
    productsFeatured,
    pagination
  });
};

// [POST] /search
module.exports.search = async (req, res) => {
  const {keyword,page} = req.query;
  console.log("Keyword received in backend:", req.query);
  const regex = new RegExp(keyword, 'i');
  let find = {
    deleted: false,
    status: "active",

  }
  let pagination = {
    currentPage: 1,
    limit: 5,
  }
  if(page){
    pagination.currentPage = Number(page);
  }
  if(keyword){
    find.title = regex;
    const totalProduct = await Products.countDocuments(find);
    pagination.totalProduct = totalProduct;
    pagination.totalPage = totalProduct > pagination.limit ? Math.ceil(totalProduct / pagination.limit) : 1;

    const products = await Products.find(find).limit(pagination.limit).skip((pagination.currentPage - 1) * pagination.limit);
    res.json({
      code: 200,
      products,
      pagination,
      message: "Tìm kiếm sản phẩm thành công"
    })
  }
  else{
    res.json({
      code: 400,
      message: "Không tìm thấy sản phẩm"
    })
  }
}

// [GET] /products/slugCategory
module.exports.category = async (req, res) => {
  const slug = req.params.slugCategory;
  const category = await productCategory.findOne({
      slug,
      status: "active",
      deleted: false,
    });

  const arrayCategories = await getSubCategory.getCategories(category.id);
  
  const arrayCategoriesId = arrayCategories.map(item => {
    return item.id;
  })

  const products = await Products.find({
    product_category_id: {$in: [category.id,...arrayCategoriesId]}
  })

  res.render("client/pages/products/detail-category", {
    message: slug,
    data: products,
    category
  });
};

// [GET] /products/detail/:slugProduct
module.exports.product = async (req,res) => {
  // console.log(req.params);
  try{
    // Lấy ra sản phẩm theo slug product
    const slug = req.params.slugProduct;
    const product = await Products.findOne({
      slug
    })
    // End Lấy ra sản phẩm theo slug product


    // Lấy ra sản phẩm theo productCategory
    let category = {};
    if(product && product.product_category_id){
      category = await productCategory.findOne({
        _id: product.product_category_id
      }).select("title");
      
    }

    // End Lấy ra sản phẩm theo productCategory

    // Lấy tất cả sản phẩm theo productCategory
    let productsRelated = [];
    if(product && product.product_category_id && category){
      productsRelated = await Products.find({
        product_category_id: category.id
      })
      
    }
    // End Lấy tất cả sản phẩm theo productCategory

  
    res.json({
      code: 200,
      message: "Thành công",
      product,
      category,
      productsRelated
    });
  }
  catch(error){
    console.log(error);
    res.json({
      code: 400,
      message: "Không tìm thấy sản phẩm"
    })
  }
}

