package org.csu.mypetstoreapi.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.AccountResponse;
import org.csu.mypetstoreapi.entity.Signon;
import org.csu.mypetstoreapi.service.AccountService;
import org.csu.mypetstoreapi.util.JWTUtil;
import org.csu.mypetstoreapi.vo.AccountVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Controller
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AccountService accountService;

    @PostMapping("/token")
    public ResponseEntity<Map<String, Object>> generateToken(@Valid @RequestBody Signon signon) {
        Map<String, Object> response = new HashMap<>();

        // 验证用户凭证
        Signon account = accountService.getSignon(signon);
        if (account == null) {
            response.put("msg", "failed");
            response.put("error", "用户名或密码错误");
            return ResponseEntity.ok(response);
        }

        // 生成JWT令牌
        Map<String, Object> claims = new HashMap<>();
        claims.put("username", signon.getUsername());
        claims.put("password", signon.getPassword());
        String jwt = JWTUtil.generateJwt(claims);

        // 构建响应
        response.put("msg", "success");
        response.put("jwt", jwt);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/account")
    public CommonResponse<AccountResponse> registerAccount(@Valid @RequestBody AccountVO accountVO) {
        // 检查用户名是否已存在
        if (accountService.getAccountByUsername(accountVO.getUsername()) != null) {
            return CommonResponse.createForError(400, "用户名已存在");
        }

        // 插入新账户
        AccountVO newAccount = accountService.insertAccount(accountVO);

        // 构建响应数据
        AccountResponse responseData = new AccountResponse(
                newAccount.getUsername(),
                newAccount.getEmail(),
                newAccount.getPhone(),
                newAccount.getFirstName(),
                newAccount.getLastName(),
                newAccount.getAddress1(),
                newAccount.getAddress2(),
                newAccount.getCity(),
                newAccount.getState(),
                newAccount.getZip(),
                newAccount.getCountry(),
                "OK"
        );

        return CommonResponse.createForSuccess("注册成功", responseData);
    }

    @GetMapping("/username/{username}")
    public ResponseEntity<Map<String, Boolean>> checkUsernameExists(
            @PathVariable
            @NotBlank(message = "用户名不能为空")
            @Size(min = 4, max = 20, message = "用户名长度必须在4-20个字符之间")
            String username) {

        boolean exists = accountService.getAccountByUsername(username) != null;
        return ResponseEntity.ok(Map.of("msg", exists));
    }
    }

