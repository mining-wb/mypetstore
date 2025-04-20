package org.csu.mypetstoreapi.entity;

/**
 * 注册响应DTO，符合接口文档要求
 */
public class AccountResponse {
    private String username;
    private String email;
    private String phone;
    private String firstName;
    private String lastName;
    private String address1;
    private String address2;
    private String city;
    private String state;
    private String zip;
    private String country;
    private String status;

    public AccountResponse(String username, String email, String phone,
                           String firstName, String lastName,
                           String address1, String address2,
                           String city, String state, String zip,
                           String country, String status) {
        this.username = username;
        this.email = email;
        this.phone = phone;
        this.firstName = firstName;
        this.lastName = lastName;
        this.address1 = address1;
        this.address2 = address2;
        this.city = city;
        this.state = state;
        this.zip = zip;
        this.country = country;
        this.status = status;
    }

    // 省略getter方法...
}
