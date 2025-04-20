package org.csu.mypetstoreapi.controller;


import jakarta.servlet.http.HttpSession;
import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.Category;
import org.csu.mypetstoreapi.entity.Item;
import org.csu.mypetstoreapi.entity.Product;
import org.csu.mypetstoreapi.service.CatalogService;
import org.csu.mypetstoreapi.vo.ItemVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
//@MapperScan("org.csu.mypetstore_user.persistence")
@RequestMapping("/catalog")
@CrossOrigin
public class CatalogController {

    @Autowired
    private CatalogService catalogService;

    //获取所有categories
    @GetMapping("/viewCategory")
    @ResponseBody
    public CommonResponse<List<Category>> getAllCategories(){
        return catalogService.getCategoryList();
    }
    //通过categoryId获取所有product
    @GetMapping("/viewCategory/{id}")
    @ResponseBody
    public CommonResponse<Category> getCategory(@PathVariable("id") String id) {
        return catalogService.getCategory(id);
    }
    //通过categoryId获取productList
    @GetMapping("/viewCategory/{id}/viewProduct")
    @ResponseBody
    public CommonResponse<List<Product>> getProductByCategory(@PathVariable("id") String id){
       return catalogService.getProductByCategory(id);
    }
    //通过productId获取所有items
    @GetMapping("viewProduct/{id}")
    @ResponseBody
    public CommonResponse<Product> getProduct(@PathVariable("id") String id){
        return catalogService.getProduct(id);
    }

    //通过productId获取itemList
    @GetMapping("viewProduct/{id}/viewItem")
    @ResponseBody
    public CommonResponse<List<ItemVO>> getitemList(@PathVariable("id") String id){
        return catalogService.getItemByProduct(id);
    }

    //通过itemId获取该item的信息
    @GetMapping("/viewItem/{id}")
    @ResponseBody
    public CommonResponse<Item> getitemById(@PathVariable("id") String id){

        return catalogService.getItem(id);
    }

    //搜索进入searchProducts
    @GetMapping("/search/{keyword}")
    @ResponseBody
    public CommonResponse<List<Product>> search(@PathVariable("keyword") String keyword) {
       return catalogService.searchProductList(keyword);
    }
}
