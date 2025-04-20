package org.csu.mypetstoreapi.service;


import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.Category;
import org.csu.mypetstoreapi.entity.Item;
import org.csu.mypetstoreapi.entity.Product;
import org.csu.mypetstoreapi.vo.ItemVO;

import java.util.List;

public interface CatalogService {
    CommonResponse<List<Category>> getCategoryList();
    CommonResponse<Category> getCategory(String catid);

    CommonResponse<List<Product>> getProductByCategory(String categoryId);
    CommonResponse<Product> getProduct(String productId);


    CommonResponse<Item> getItem(String itemid);
    CommonResponse<List<ItemVO>> getItemByProduct(String productid);


    CommonResponse<List<Product>> searchProductList(String keyword);

}
