package org.csu.mypetstoreapi.entity;

/**
 * 登录响应DTO，符合接口文档要求
 */
public class LoginResponse {
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String status;

    public LoginResponse(String username, String email,
                         String firstName, String lastName,
                         String status) {
        this.username = username;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.status = status;
    }

    // Getter方法
    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getStatus() {
        return status;
    }
}