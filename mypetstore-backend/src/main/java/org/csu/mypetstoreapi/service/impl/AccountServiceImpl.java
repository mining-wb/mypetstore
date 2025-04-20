package org.csu.mypetstoreapi.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import org.csu.mypetstoreapi.common.CommonResponse;
import org.csu.mypetstoreapi.entity.Signon;
import org.csu.mypetstoreapi.service.AccountService;
import org.csu.mypetstoreapi.vo.AccountVO;
import org.csu.mypetstoreapi.entity.Account;
import org.csu.mypetstoreapi.entity.BannerData;
import org.csu.mypetstoreapi.entity.Profile;
import org.csu.mypetstoreapi.persistence.AccountMapper;
import org.csu.mypetstoreapi.persistence.BannerDataMapper;
import org.csu.mypetstoreapi.persistence.ProfileMapper;
import org.csu.mypetstoreapi.persistence.SignOnMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service("accountService")
public class AccountServiceImpl implements AccountService{
    @Autowired
    private AccountMapper accountMapper;
    @Autowired
    private BannerDataMapper bannerDataMapper;
    @Autowired
    private ProfileMapper profileMapper;
    @Autowired
    private SignOnMapper signOnMapper;

    @Override
    public   CommonResponse<AccountVO> getAccount(String username,String password){
        QueryWrapper<Signon> queryWrapper=new QueryWrapper<>();
        queryWrapper.eq("username",username);
        queryWrapper.eq("password",password);

        Signon signOn=signOnMapper.selectOne(queryWrapper);
        if(signOn==null){
            return CommonResponse.createForError("用户名或密码不正确");

        }
        return getAccount(username);

    }
    @Override
    public CommonResponse<AccountVO> getAccount(String username){
        Account account = accountMapper.selectById(username);
        if (account == null){
            return CommonResponse.createForError("获取用户信息失败");
        }
        
        Profile profile = profileMapper.selectById(username);
        BannerData bannerData = null;
        
        // 添加对profile的空值检查
        if (profile != null && profile.getFavouriteCategoryId() != null) {
            bannerData = bannerDataMapper.selectById(profile.getFavouriteCategoryId());
        } else if (profile == null) {
            // 如果Profile不存在，创建一个默认的Profile
            profile = new Profile();
            profile.setFavouriteCategoryId("DOGS"); // 设置默认喜爱类别
            profile.setLanguagePreference("english"); // 设置默认语言
            profile.setListOption(true);
            profile.setBannerOption(true);
            
            // 保存新创建的Profile
            profileMapper.insert(profile);
            System.out.println("Created new Profile for username: " + username);
            
            // 获取默认Banner
            bannerData = bannerDataMapper.selectById("DOGS");
        }
        
        AccountVO accountVO = entityToVO(account, profile, bannerData);
        return CommonResponse.createForSuccess(accountVO);
    }

    @Override
    public AccountVO getAccountByUsername(String username) {
        AccountVO accountVO = new AccountVO();
        QueryWrapper<Signon> queryWrapper = new QueryWrapper();
        queryWrapper.eq("username", username);
        Signon signon = (Signon)this.signOnMapper.selectOne(queryWrapper);
        if (signon != null) {
            Account account = (Account)this.accountMapper.selectById(username);
            Profile profile = (Profile)this.profileMapper.selectById(username);
            
            // 设置基本账户信息
            accountVO.setUsername(account.getUsername());
            accountVO.setPassword(signon.getPassword());
            accountVO.setEmail(account.getEmail());
            accountVO.setFirstName(account.getFirstName());
            accountVO.setLastName(account.getLastName());
            accountVO.setStatus(account.getStatus());
            accountVO.setAddress1(account.getAddress1());
            accountVO.setAddress2(account.getAddress2());
            accountVO.setCity(account.getCity());
            accountVO.setState(account.getState());
            accountVO.setZip(account.getZip());
            accountVO.setCountry(account.getCountry());
            accountVO.setPhone(account.getPhone());
            
            // 处理 profile 可能为 null 的情况
            if (profile != null) {
                accountVO.setLanguagePreference(profile.getLanguagePreference());
                accountVO.setFavouriteCategoryId(profile.getFavouriteCategoryId());
                accountVO.setListOption(profile.isListOption());
                accountVO.setBannerOption(profile.isBannerOption());
            } else {
                // 创建默认的 Profile
                profile = new Profile();
                profile.setFavouriteCategoryId("DOGS");
                profile.setLanguagePreference("english");
                profile.setListOption(true);
                profile.setBannerOption(true);
                
                // 保存到数据库
                profileMapper.insert(profile);
                System.out.println("Created new Profile for username in getAccountByUsername: " + username);
                
                // 设置默认值到 AccountVO
                accountVO.setLanguagePreference("english");
                accountVO.setFavouriteCategoryId("DOGS");
                accountVO.setListOption(true);
                accountVO.setBannerOption(true);
            }
            
            return accountVO;
        } else {
            return null;
        }
    }

    @Override
    public AccountVO getAccountByUsernameAndPassword(String username, String password) {
        AccountVO accountVO = new AccountVO();
        QueryWrapper<Signon> queryWrapper = new QueryWrapper();
        ((QueryWrapper)queryWrapper.eq("username", username)).eq("password", password);
        Signon signon = (Signon)this.signOnMapper.selectOne(queryWrapper);
        if (signon != null) {
            Account account = (Account)this.accountMapper.selectById(username);
            Profile profile = (Profile)this.profileMapper.selectById(username);
            
            // 设置基本账户信息
            accountVO.setUsername(account.getUsername());
            accountVO.setPassword(signon.getPassword());
            accountVO.setEmail(account.getEmail());
            accountVO.setFirstName(account.getFirstName());
            accountVO.setLastName(account.getLastName());
            accountVO.setStatus(account.getStatus());
            accountVO.setAddress1(account.getAddress1());
            accountVO.setAddress2(account.getAddress2());
            accountVO.setCity(account.getCity());
            accountVO.setState(account.getState());
            accountVO.setZip(account.getZip());
            accountVO.setCountry(account.getCountry());
            accountVO.setPhone(account.getPhone());
            
            // 处理 profile 可能为 null 的情况
            if (profile != null) {
                accountVO.setLanguagePreference(profile.getLanguagePreference());
                accountVO.setFavouriteCategoryId(profile.getFavouriteCategoryId());
                accountVO.setListOption(profile.isListOption());
                accountVO.setBannerOption(profile.isBannerOption());
            } else {
                // 创建默认的 Profile
                profile = new Profile();
                profile.setFavouriteCategoryId("DOGS");
                profile.setLanguagePreference("english");
                profile.setListOption(true);
                profile.setBannerOption(true);
                
                // 保存到数据库
                profileMapper.insert(profile);
                System.out.println("Created new Profile for username in getAccountByUsernameAndPassword: " + username);
                
                // 设置默认值到 AccountVO
                accountVO.setLanguagePreference("english");
                accountVO.setFavouriteCategoryId("DOGS");
                accountVO.setListOption(true);
                accountVO.setBannerOption(true);
            }
            
            return accountVO;
        } else {
            return null;
        }
    }

    @Override
    @Transactional  // 添加事务注解确保操作的原子性
    public AccountVO insertAccount(AccountVO accountVO) {
        try {
            System.out.println("开始注册用户: " + accountVO.getUsername());
            
            // 先检查Profile表中是否存在该用户
            Profile existingProfile = profileMapper.selectById(accountVO.getUsername());
            if (existingProfile != null) {
                System.out.println("Profile表中已存在用户: " + accountVO.getUsername());
                // 已存在的用户，直接返回，不进行插入操作
                return accountVO;
            }
            
            // 插入Account
            Account account = new Account();
            account.setUsername(accountVO.getUsername());
            account.setEmail(accountVO.getEmail());
            account.setFirstName(accountVO.getFirstName());
            account.setLastName(accountVO.getLastName());
            account.setStatus(accountVO.getStatus());
            account.setAddress1(accountVO.getAddress1());
            account.setAddress2(accountVO.getAddress2());
            account.setCity(accountVO.getCity());
            account.setState(accountVO.getState());
            account.setCountry(accountVO.getCountry());
            account.setZip(accountVO.getZip());
            account.setPhone(accountVO.getPhone());
            this.accountMapper.insert(account);
            System.out.println("Account表插入成功: " + accountVO.getUsername());
            
            // 插入Profile - 注意这里只使用username，不再设置userId
            Profile profile = new Profile();
            profile.setUsername(accountVO.getUsername());  // 使用username作为主键
            // 不再设置userId，避免SQL错误
            profile.setFavouriteCategoryId(accountVO.getFavouriteCategoryId());
            profile.setLanguagePreference(accountVO.getLanguagePreference());
            profile.setListOption(accountVO.isListOption());
            profile.setBannerOption(true);
            int profileResult = this.profileMapper.insert(profile);
            System.out.println("Profile表插入结果: " + profileResult + ", 用户名: " + accountVO.getUsername());
            
            // 检查Signon表中是否存在用户
            QueryWrapper<Signon> queryWrapper = new QueryWrapper<>();
            queryWrapper.eq("username", accountVO.getUsername());
            Signon existingSignon = signOnMapper.selectOne(queryWrapper);
            
            // 如果Signon表中不存在该用户，则插入
            if (existingSignon == null) {
                // 只修改Signon部分，确保正确插入用户名和密码
                Signon signon = new Signon();
                signon.setUsername(accountVO.getUsername());  // 直接使用accountVO的用户名
                signon.setPassword(accountVO.getPassword());
                int result = this.signOnMapper.insert(signon);
                
                // 添加日志输出Signon插入结果
                System.out.println("Signon表插入结果: " + result + ", 用户名: " + accountVO.getUsername());
            } else {
                System.out.println("Signon表中已存在用户: " + accountVO.getUsername());
            }
            
            return accountVO;
        } catch (Exception e) {
            System.out.println("注册用户失败: " + e.getMessage());
            e.printStackTrace();
            throw e; // 重新抛出异常，确保事务回滚
        }
    }

    @Override
    public void updateAccount(AccountVO accountVO) {
        try {
            // 详细日志记录
            System.out.println("Updating account for user: " + accountVO.getUsername());
            System.out.println("Account data: " + accountVO.toString());
            
            // 先查询现有账户信息
            Account existingAccount = accountMapper.selectById(accountVO.getUsername());
            if (existingAccount == null) {
                System.out.println("Error: Account not found with username: " + accountVO.getUsername());
                return;
            }
            
            // 更新账户基本信息
            Account account = new Account();
            account.setUsername(accountVO.getUsername());
            account.setEmail(accountVO.getEmail());
            account.setFirstName(accountVO.getFirstName());
            account.setLastName(accountVO.getLastName());
            account.setStatus(accountVO.getStatus());
            account.setAddress1(accountVO.getAddress1());
            account.setAddress2(accountVO.getAddress2());
            account.setCity(accountVO.getCity());
            account.setState(accountVO.getState());
            account.setCountry(accountVO.getCountry());
            account.setZip(accountVO.getZip());
            account.setPhone(accountVO.getPhone());
            
            // 使用条件更新而不是主键更新
            QueryWrapper<Account> accountWrapper = new QueryWrapper<>();
            accountWrapper.eq("userid", accountVO.getUsername());
            int accountUpdateResult = this.accountMapper.update(account, accountWrapper);
            System.out.println("Account update result: " + accountUpdateResult);
            
            // 先查询现有Profile信息
            Profile existingProfile = profileMapper.selectById(accountVO.getUsername());
            if (existingProfile == null) {
                System.out.println("Error: Profile not found with username: " + accountVO.getUsername());
                return;
            }
            
            // 更新Profile信息
            Profile profile = new Profile();
            profile.setUsername(accountVO.getUsername());
            profile.setFavouriteCategoryId(accountVO.getFavouriteCategoryId());
            profile.setLanguagePreference(accountVO.getLanguagePreference());
            profile.setListOption(accountVO.isListOption());
            profile.setBannerOption(accountVO.isBannerOption());
            
            // 使用条件更新而不是主键更新
            QueryWrapper<Profile> profileWrapper = new QueryWrapper<>();
            profileWrapper.eq("userid", accountVO.getUsername());
            int profileUpdateResult = this.profileMapper.update(profile, profileWrapper);
            System.out.println("Profile update result: " + profileUpdateResult);
            
            // 如果有密码更新
            if (accountVO.getPassword() != null && !accountVO.getPassword().isEmpty()) {
                try {
                    // 先查询现有SignOn信息
                    QueryWrapper<Signon> queryWrapper = new QueryWrapper<>();
                    queryWrapper.eq("username", accountVO.getUsername());
                    Signon existingSignon = signOnMapper.selectOne(queryWrapper);
                    
                    if (existingSignon == null) {
                        System.out.println("Error: Signon not found with username: " + accountVO.getUsername());
                        return;
                    }
                    
                    System.out.println("Updating password for user: " + accountVO.getUsername());
                    System.out.println("New password (MD5): " + accountVO.getPassword());
                    System.out.println("Old password (stored): " + existingSignon.getPassword());
                    
                    // 检查密码长度，数据库可能限制为20字符
                    String passwordToUse = accountVO.getPassword();
                    if (passwordToUse.length() > 20) {
                        System.out.println("Password too long (" + passwordToUse.length() + " chars), truncating to 20 chars");
                        passwordToUse = passwordToUse.substring(0, 20);
                        System.out.println("Truncated password: " + passwordToUse);
                    }
                    
                    // 第一步尝试: 使用专门方法更新密码
                    try {
                        int directUpdateResult = signOnMapper.updatePassword(accountVO.getUsername(), passwordToUse);
                        System.out.println("Direct SQL update result: " + directUpdateResult);
                        
                        if (directUpdateResult > 0) {
                            System.out.println("Password updated successfully with direct SQL");
                            return;
                        }
                    } catch (Exception ex) {
                        System.out.println("Exception using updatePassword method: " + ex.getMessage());
                        // 继续尝试其他方法
                    }
                    
                    // 第二步尝试: 使用条件更新
                    Signon signon = new Signon();
                    signon.setUsername(accountVO.getUsername());
                    signon.setPassword(passwordToUse);
                    
                    int updateResult = this.signOnMapper.update(signon, queryWrapper);
                    System.out.println("Wrapper-based update result: " + updateResult);
                    
                    if (updateResult <= 0) {
                        System.out.println("Wrapper-based update FAILED");
                        
                        // 第三步尝试: 使用ID更新
                        existingSignon.setPassword(passwordToUse);
                        int idUpdateResult = this.signOnMapper.updateById(existingSignon);
                        System.out.println("ID-based update result: " + idUpdateResult);
                        
                        if (idUpdateResult <= 0) {
                            System.out.println("WARNING: All password update attempts failed!");
                        } else {
                            System.out.println("Password updated successfully with ID-based update");
                        }
                    } else {
                        System.out.println("Password updated successfully with wrapper-based update");
                    }
                } catch (Exception e) {
                    System.out.println("Exception updating password: " + e.getMessage());
                    e.printStackTrace();
                }
            }
        } catch (Exception e) {
            System.out.println("Exception during account update: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @Override
    public Signon getSignon(Signon signon) {
        QueryWrapper<Signon> queryWrapper=new QueryWrapper<>();
        queryWrapper.eq("username",signon.getUsername()).eq("password",signon.getPassword());
        return signOnMapper.selectOne(queryWrapper);
    }


    private AccountVO entityToVO(Account account,Profile profile,BannerData bannerData){
     AccountVO accountVO=new AccountVO();
     accountVO.setUsername(account.getUsername());
     accountVO.setPassword("");
        accountVO.setEmail(account.getEmail());
        accountVO.setFirstName(account.getFirstName());
        accountVO.setLastName(account.getLastName());
        accountVO.setStatus(account.getStatus());
        accountVO.setAddress1(account.getAddress1());
        accountVO.setAddress2(account.getAddress2());
        accountVO.setCity(account.getCity());
        accountVO.setState(account.getState());
        accountVO.setZip(account.getZip());
        accountVO.setCountry(account.getCountry());
        accountVO.setPhone(account.getPhone());
        accountVO.setLanguagePreference(profile.getLanguagePreference());
        accountVO.setFavouriteCategoryId(profile.getFavouriteCategoryId());
        accountVO.setListOption(profile.isListOption());
        accountVO.setBannerOption(profile.isBannerOption());
        return accountVO;


    }
}
