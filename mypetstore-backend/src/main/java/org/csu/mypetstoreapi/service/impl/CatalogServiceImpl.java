package org.csu.mypetstoreapi.service.impl;


import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.Category;
import org.csu.mypetstoreapi.entity.Item;
import org.csu.mypetstoreapi.entity.ItemInventory;
import org.csu.mypetstoreapi.entity.Product;
import org.csu.mypetstoreapi.persistence.CategoryMapper;
import org.csu.mypetstoreapi.persistence.ItemInventoryMapper;
import org.csu.mypetstoreapi.persistence.ItemMapper;
import org.csu.mypetstoreapi.persistence.ProductMapper;
import org.csu.mypetstoreapi.service.CatalogService;
import org.csu.mypetstoreapi.vo.ItemVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service("CatalogService")
public class CatalogServiceImpl implements CatalogService {

    @Autowired
    private CategoryMapper categoryMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private ItemMapper itemMapper;

    @Autowired
    private ItemInventoryMapper itemInventoryMapper;

    @Override
    public CommonResponse<List<Category>> getCategoryList() {
        List<Category> categoryList=categoryMapper.selectList(null);
        if(categoryList.isEmpty()){
            return CommonResponse.createForSuccessMessage("没有分类信息");

        }
        return CommonResponse.createForSuccess(categoryList);
    }

    @Override
    public CommonResponse<Category> getCategory(String catid) {
        Category category=  categoryMapper.selectById(catid);
        if(category==null){
            return CommonResponse.createForSuccessMessage("没有该ID的Category");
        }
        return CommonResponse.createForSuccess(category);
    }


    @Override
    public CommonResponse<Product> getProduct(String productId) {
        Product product=productMapper.selectById(productId);
        if(product==null){
            return  CommonResponse.createForSuccessMessage("没有该ID的Product");
        }
        return CommonResponse.createForSuccess(product);
    }

    @Override
    public CommonResponse<List<Product>> getProductByCategory(String categoryId) {
        QueryWrapper<Product> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("category", categoryId);
        List<Product> productList = productMapper.selectList(queryWrapper);
        if (productList.isEmpty()) {
            return CommonResponse.createForSuccessMessage("没有该分类下的Product");
        }
        return CommonResponse.createForSuccess(productList);
    }


    @Override
    public CommonResponse<Item> getItem(String itemId) {
        Item item = itemMapper.selectById(itemId);
        if (item == null) {
            return CommonResponse.createForSuccessMessage("没有该ID的Item");
        }
        return CommonResponse.createForSuccess(item);
    }

    @Override
    public CommonResponse<List<ItemVO>> getItemByProduct(String productId) {
        QueryWrapper<Item> queryWrapper = new QueryWrapper<>();
        queryWrapper.eq("productid", productId);
        List<Item> itemList = itemMapper.selectList(queryWrapper);
        if (itemList.isEmpty()) {
            return CommonResponse.createForSuccessMessage("没有该Product下的Item");
        }
        Product product = productMapper.selectById(productId);

        List<ItemVO> itemVOList = new ArrayList<>();
        for (Item item : itemList) {
            ItemVO itemVO = itemToItemVO(item , product);
            itemVOList.add(itemVO);
        }
        return CommonResponse.createForSuccess(itemVOList);
    }

    private ItemVO itemToItemVO(Item item , Product product) {
        ItemVO itemVO = new ItemVO();
        itemVO.setItemId(item.getItemId());
        itemVO.setProductId(product.getProductId());
        itemVO.setListPrice(item.getListPrice());
        itemVO.setUnitCost(item.getUnitCost());
        itemVO.setSupplierId(item.getSupplierId());
        itemVO.setStatus(item.getStatus());
        itemVO.setAttribute1(item.getAttribute1());
        itemVO.setAttribute2(item.getAttribute2());
        itemVO.setAttribute3(item.getAttribute3());
        itemVO.setAttribute4(item.getAttribute4());
        itemVO.setAttribute5(item.getAttribute5());

        itemVO.setCategoryId(product.getCategoryId());
        itemVO.setProductName(product.getName());
        itemVO.setProductDescription(product.getDescription());

        ItemInventory itemInventory = itemInventoryMapper.selectById(item.getItemId());
        if (itemInventory != null) {
            itemVO.setQuantity(itemInventory.getQuantity());
        } else {
            itemVO.setQuantity(0);
        }

        return itemVO;
    }

    @Override
    public CommonResponse<List<Product>> searchProductList(String keyword) {
        QueryWrapper<Product> searchProductQueryWrapper = new QueryWrapper<>();
        searchProductQueryWrapper.like("name",keyword);

        List<Product> searchProductList = productMapper.selectList(searchProductQueryWrapper);
        if(searchProductList.isEmpty()){
            return CommonResponse.createForSuccessMessage("没有相关关键字的product");

        }
        return CommonResponse.createForSuccess(searchProductList);
    }
}
