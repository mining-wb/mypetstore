package org.csu.mypetstoreapi.service;

import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.Cart;
import org.csu.mypetstoreapi.entity.CartItem;

import java.util.List;

public interface CartService {

    CommonResponse<List<CartItem>> getCart(String username);

    void addItemToCart(String username, String itemId);

    void removeItem(String username, String itemId);

    void clearCart(String username);

    void updateCart(String username);

    void ChangeCartItemQuantity(String username, String itemId, int quantity);
}
