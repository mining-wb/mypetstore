package org.csu.mypetstoreapi.entity;

import lombok.Data;

/**
 * 用于接收购物车数量更新的请求体
 */
@Data
public class QuantityRequest {
    private int quantity;
    
    // 无参构造函数
    public QuantityRequest() {
    }
    
    // 带参构造函数
    public QuantityRequest(int quantity) {
        this.quantity = quantity;
    }
    
    public int getQuantity() {
        return quantity;
    }
    
    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }
} 