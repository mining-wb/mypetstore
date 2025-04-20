package org.csu.mypetstoreapi.entity;

import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CartItem {
    private String itemId;
    private String name;
    private BigDecimal price;
    private Integer quantity;
    private BigDecimal totalPrice;
    private boolean inStock = true; // 默认设置为true
    
    // 无参构造函数
    public CartItem() {
    }
    
    // 带参构造函数
    public CartItem(String itemId, String name, BigDecimal price, Integer quantity, BigDecimal totalPrice) {
        this.itemId = itemId;
        this.name = name;
        this.price = price;
        this.quantity = quantity;
        this.totalPrice = totalPrice;
    }
}
