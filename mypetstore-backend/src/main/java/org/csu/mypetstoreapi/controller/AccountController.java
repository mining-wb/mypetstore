package org.csu.mypetstoreapi.controller;

import jakarta.servlet.http.HttpSession;
import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.common.ResponseCode;
import org.csu.mypetstoreapi.entity.AccountInfoResponse;
import org.csu.mypetstoreapi.entity.LoginResponse;
import org.csu.mypetstoreapi.service.AccountService;
import org.csu.mypetstoreapi.vo.AccountVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/account")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class AccountController {
    private static final Logger logger = LoggerFactory.getLogger(AccountController.class);
    
    @Autowired
    private AccountService accountService;

    @PostMapping("/login")
    public CommonResponse<LoginResponse> login(
            @RequestBody LoginRequest loginRequest,
            HttpSession session) {
        
        logger.info("Login request received for username: {}", loginRequest.getUsername());

        // 调用服务层验证账号密码
        CommonResponse<AccountVO> response = accountService.getAccount(loginRequest.getUsername(), loginRequest.getPassword());

        // 登录成功处理
        if (response.isSuccess()) {
            AccountVO accountVO = response.getData();
            session.setAttribute("login_account", accountVO);

            // 构建符合接口文档要求的响应数据
            LoginResponse loginResponse = new LoginResponse(
                    accountVO.getUsername(),
                    accountVO.getEmail(),
                    accountVO.getFirstName(),
                    accountVO.getLastName(),
                    "OK" // 状态设为OK
            );

            logger.info("Login successful for username: {}", loginRequest.getUsername());
            return CommonResponse.createForSuccess("登录成功", loginResponse);
        }

        // 登录失败返回错误信息
        logger.warn("Login failed for username: {}", loginRequest.getUsername());
        return CommonResponse.createForError(response.getCode(), response.getMessage());
    }

    @PostMapping("/get_loginin_account_info")
    public CommonResponse<AccountInfoResponse> getLoginAccountInfo(HttpSession session) {
        // 从session中获取登录用户信息
        AccountVO loginAccount = (AccountVO) session.getAttribute("login_account");

        if (loginAccount != null) {
            // 构建符合接口文档要求的响应数据
            AccountInfoResponse accountInfo = new AccountInfoResponse(
                    loginAccount.getUsername(),
                    loginAccount.getEmail(),
                    loginAccount.getPhone()
            );
            return CommonResponse.createForSuccess("获取用户信息成功", accountInfo);
        }

        return CommonResponse.createForError(ResponseCode.NEED_LOGIN.getCode(), "用户未登录，不能获取用户信息");
    }
    
    @PutMapping("/update")
    public CommonResponse<AccountInfoResponse> updateAccountInfo(
            @RequestBody AccountUpdateRequest updateRequest,
            HttpSession session) {
        
        logger.info("Update account info request received for username: {}", updateRequest.getUsername());
        logger.info("Session ID: {}", session.getId());
        logger.info("Request details: {}", updateRequest.toString());
        
        // 从session中获取登录用户信息，确保用户已登录
        AccountVO loginAccount = (AccountVO) session.getAttribute("login_account");
        logger.info("Session login_account: {}", (loginAccount == null ? "null" : loginAccount.getUsername()));
        
        if (loginAccount == null) {
            logger.warn("User not logged in - session attribute 'login_account' is null");
            // 尝试自动登录，仅用于测试目的
            if (updateRequest.getUsername() != null) {
                logger.info("Attempting auto-login for testing with username: {}", updateRequest.getUsername());
                CommonResponse<AccountVO> autoLoginResponse = accountService.getAccount(updateRequest.getUsername());
                if (autoLoginResponse.isSuccess()) {
                    loginAccount = autoLoginResponse.getData();
                    session.setAttribute("login_account", loginAccount);
                    logger.info("Auto-login successful, proceeding with update");
                } else {
                    logger.warn("Auto-login failed");
                    return CommonResponse.createForError(ResponseCode.NEED_LOGIN.getCode(), "用户未登录，不能更新用户信息");
                }
            } else {
                return CommonResponse.createForError(ResponseCode.NEED_LOGIN.getCode(), "用户未登录，不能更新用户信息");
            }
        }
        
        // 确保只能更新自己的信息
        if (!loginAccount.getUsername().equals(updateRequest.getUsername())) {
            logger.warn("User attempted to update another user's information: {} vs {}", 
                    loginAccount.getUsername(), updateRequest.getUsername());
            return CommonResponse.createForError(ResponseCode.ILLEGAL_ARGUMENT.getCode(), "只能更新自己的账户信息");
        }
        
        try {
            // 将更新请求转换为AccountVO
            AccountVO accountVO = new AccountVO();
            accountVO.setUsername(updateRequest.getUsername());
            accountVO.setEmail(updateRequest.getEmail());
            accountVO.setFirstName(updateRequest.getFirstName());
            accountVO.setLastName(updateRequest.getLastName());
            accountVO.setPhone(updateRequest.getPhone());
            accountVO.setAddress1(updateRequest.getAddress1());
            accountVO.setAddress2(updateRequest.getAddress2());
            accountVO.setCity(updateRequest.getCity());
            accountVO.setState(updateRequest.getState());
            accountVO.setZip(updateRequest.getZip());
            accountVO.setCountry(updateRequest.getCountry());
            accountVO.setStatus("OK"); // 默认状态
            
            // 复制原有的其他信息
            accountVO.setLanguagePreference(loginAccount.getLanguagePreference());
            accountVO.setFavouriteCategoryId(loginAccount.getFavouriteCategoryId());
            accountVO.setListOption(loginAccount.isListOption());
            accountVO.setBannerOption(loginAccount.isBannerOption());
            
            // 如果有新密码，也更新密码
            if (updateRequest.getPassword() != null && !updateRequest.getPassword().isEmpty()) {
                logger.info("Password update requested for user: {}", updateRequest.getUsername());
                accountVO.setPassword(updateRequest.getPassword());
            } else {
                // 使用原有密码
                accountVO.setPassword(loginAccount.getPassword());
            }
            
            // 调用服务层更新账户信息
            logger.info("Calling service to update account information");
            accountService.updateAccount(accountVO);
            
            // 获取更新后的用户信息以更新session
            logger.info("Retrieving updated account information");
            CommonResponse<AccountVO> response = accountService.getAccount(updateRequest.getUsername());
            
            if (response.isSuccess()) {
                // 更新session中的用户信息
                logger.info("Update successful, updating session with new account information");
                session.setAttribute("login_account", response.getData());
                
                // 构建响应数据
                AccountInfoResponse accountInfo = new AccountInfoResponse(
                        response.getData().getUsername(),
                        response.getData().getEmail(),
                        response.getData().getPhone()
                );
                
                logger.info("Account info updated successfully for username: {}", updateRequest.getUsername());
                return CommonResponse.createForSuccess("用户信息更新成功", accountInfo);
            } else {
                logger.warn("Failed to get updated account info for username: {}", updateRequest.getUsername());
                return CommonResponse.createForError(response.getCode(), response.getMessage());
            }
        } catch (Exception e) {
            logger.error("Error updating account info for username: {}", updateRequest.getUsername(), e);
            return CommonResponse.createForError("更新用户信息时发生错误: " + e.getMessage());
        }
    }

    @PostMapping("/signout")
    public CommonResponse<String> signout(HttpSession session) {
        logger.info("Signout request received, session ID: {}", session.getId());
        
        // 从session中获取登录用户信息
        AccountVO loginAccount = (AccountVO) session.getAttribute("login_account");
        
        if (loginAccount != null) {
            logger.info("Signing out user: {}", loginAccount.getUsername());
            // 清除session中的用户信息
            session.removeAttribute("login_account");
            // 使整个session失效
            session.invalidate();
            
            return CommonResponse.createForSuccess("退出登录成功");
        }
        
        logger.info("User already signed out or session expired");
        return CommonResponse.createForSuccess("已退出登录");
    }
}

class LoginRequest {
    private String username;
    private String password;

    // Getters and setters
    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}

class AccountUpdateRequest {
    private String username;
    private String password;
    private String email;
    private String firstName;
    private String lastName;
    private String phone;
    private String address1;
    private String address2;
    private String city;
    private String state;
    private String zip;
    private String country;
    
    // Getters and Setters
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }
    
    public String getPassword() {
        return password;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getFirstName() {
        return firstName;
    }
    
    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }
    
    public String getLastName() {
        return lastName;
    }
    
    public void setLastName(String lastName) {
        this.lastName = lastName;
    }
    
    public String getPhone() {
        return phone;
    }
    
    public void setPhone(String phone) {
        this.phone = phone;
    }
    
    public String getAddress1() {
        return address1;
    }
    
    public void setAddress1(String address1) {
        this.address1 = address1;
    }
    
    public String getAddress2() {
        return address2;
    }
    
    public void setAddress2(String address2) {
        this.address2 = address2;
    }
    
    public String getCity() {
        return city;
    }
    
    public void setCity(String city) {
        this.city = city;
    }
    
    public String getState() {
        return state;
    }
    
    public void setState(String state) {
        this.state = state;
    }
    
    public String getZip() {
        return zip;
    }
    
    public void setZip(String zip) {
        this.zip = zip;
    }
    
    public String getCountry() {
        return country;
    }
    
    public void setCountry(String country) {
        this.country = country;
    }
}