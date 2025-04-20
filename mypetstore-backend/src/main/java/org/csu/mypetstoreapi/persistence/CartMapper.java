package org.csu.mypetstoreapi.persistence;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.*;
import org.csu.mypetstoreapi.entity.Cart;
import org.csu.mypetstoreapi.entity.CartItem;

import java.util.List;

@Mapper
public interface CartMapper extends BaseMapper<Cart> {
    @Select("SELECT i.itemid, p.name, i.listprice as price, c.quantity, " +
            "(i.listprice * c.quantity) AS totalPrice " +
            "FROM cart c " +
            "JOIN item i ON c.itemid = i.itemid " +
            "JOIN product p ON i.productid = p.productid " +
            "WHERE c.username = #{username}")
    List<CartItem> getCartItem(String username);
    
    @Delete("DELETE FROM cart WHERE itemId= #{itemId} AND username= #{username}")
    void removeItem(String username, String itemId);
    
    @Insert("INSERT INTO cart (itemid, username, quantity) VALUES (#{itemId}, #{username}, 1);")
    void addItemToCart(String username, String itemId);
    
    @Delete("DELETE FROM cart WHERE username= #{username}")
    void clearCart(String username);
    
    @Update("UPDATE cart SET quantity = quantity + 1 WHERE username= #{username}")
    void updateCart(String username);
    
    @Update("UPDATE cart SET quantity=#{quantity} WHERE itemId= #{itemId} AND username= #{username}")
    void ChangeCartItemQuantity(String username, String itemId, int quantity);
}
