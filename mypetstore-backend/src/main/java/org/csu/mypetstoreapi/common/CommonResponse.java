package org.csu.mypetstoreapi.common;

import java.io.Serializable;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Getter;

import java.io.Serializable;

@Getter
//Json序列化时空的数据不会被包含
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CommonResponse<T> implements Serializable {
    @Getter
    private int code;
    @Getter
    private String message;

    private int status;
    private String msg;
    private T data;
@JsonIgnore
    public boolean isSuccess(){
        return this.status==ResponseCode.SUCCESS.getCode();
    }

    private CommonResponse(int status){
        this.status=status;
    }
    private CommonResponse(int status,String msg){
        this.status = status;
        this.msg=msg;

    }
    private CommonResponse(int status,String msg,T data){
        this.status = status;
        this.msg=msg;
        this.data=data;
    }
    private CommonResponse(int status,T data){
        this.status = status;
        this.data=data;
    }

    public static <T> CommonResponse<T> createForSuccess(){
        return  new CommonResponse<T>(ResponseCode.SUCCESS.getCode());
    }
    public static <T> CommonResponse<T> createForSuccess(T data){
        return  new CommonResponse<T>(ResponseCode.SUCCESS.getCode(),data);
    }
    public static <T> CommonResponse<T> createForSuccessMessage(String msg){
        return  new CommonResponse<T>(ResponseCode.SUCCESS.getCode(),msg);
    }
    public static <T> CommonResponse<T> createForSuccess(String msg,T data){
        return  new CommonResponse<T>(ResponseCode.SUCCESS.getCode(),msg,data);
    }
    public static <T> CommonResponse<T> createForError(){
        return  new CommonResponse<T>(ResponseCode.ERROR.getCode(),ResponseCode.ERROR.getDescription());
    }
    public static <T> CommonResponse<T> createForError(String msg){
        return  new CommonResponse<T>(ResponseCode.ERROR.getCode(),msg);
    }
    public static <T> CommonResponse<T> createForError(int code,String msg){
        return  new CommonResponse<T>(code,msg);
    }

}

