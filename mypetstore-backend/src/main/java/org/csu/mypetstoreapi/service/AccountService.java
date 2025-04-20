package org.csu.mypetstoreapi.service;


import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.Signon;
import org.csu.mypetstoreapi.vo.AccountVO;

public interface AccountService {
    CommonResponse<AccountVO> getAccount(String username,String password);
    CommonResponse<AccountVO> getAccount(String username);

    AccountVO getAccountByUsername(String username);

    AccountVO getAccountByUsernameAndPassword(String username, String password);

    AccountVO insertAccount(AccountVO accountVO);

    void updateAccount(AccountVO accountVO);

    Signon getSignon(Signon signon);

}