package org.csu.mypetstoreapi.entity;

/**
 * 用户信息响应DTO，符合接口文档要求
 */
public class AccountInfoResponse {
    private String username;
    private String email;
    private String phone;

    public AccountInfoResponse(String username, String email, String phone) {
        this.username = username;
        this.email = email;
        this.phone = phone;
    }

    // Getter方法
    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }
}