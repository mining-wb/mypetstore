package org.csu.mypetstoreapi.vo;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class CartItemVO {
    private ItemVO item;
    private String itemId;
    private Integer quantity;
    private boolean inStock;
    private BigDecimal total = new BigDecimal("0");

    public BigDecimal getTotal(){
        if (item != null && item.getListPrice() != null) {
            total = item.getListPrice().multiply(new BigDecimal(quantity));
        } else {
            total = null;
        }
        return total;
    }
}