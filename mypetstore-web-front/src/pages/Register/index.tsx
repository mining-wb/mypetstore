import React, { useState } from 'react';
import { Form, Input, Button, message, Typography, Divider, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined, HomeOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '@/services/auth';
import './index.less';

const { Title } = Typography;

interface RegisterForm {
  username: string;
  password: string;
  confirmPassword: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

const Register: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values: RegisterForm) => {
    try {
      setLoading(true);
      
      // 构建完整的用户数据
      const userData = {
        username: values.username,
        password: values.password,
        email: values.email,
        phone: values.phone,
        firstName: values.firstName,
        lastName: values.lastName,
        address1: values.address1,
        address2: values.address2 || '',
        city: values.city,
        state: values.state,
        zip: values.zip,
        country: values.country,
        status: "OK",  // 默认状态
        languagePreference: "english",  // 默认语言
        favouriteCategoryId: "DOGS",  // 默认喜爱分类
        listOption: true,  // 默认选项
        bannerOption: true  // 默认选项
      };
      
      console.log('注册提交的数据:', userData);
      
      await register(userData);
      message.success('注册成功，请登录');
      navigate('/login');
    } catch (error) {
      console.error('注册失败:', error);
      message.error('注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-box">
        <div className="logo-wrapper">
          <Link to="/">
            <img src="/images/logo-topbar.gif" alt="MyPetStore Logo" />
            <span>MyPetStore</span>
          </Link>
        </div>
        <div className="register-form-container">
          <Title level={2}>用户注册</Title>
          <Form
            form={form}
            name="register"
            className="register-form"
            onFinish={onFinish}
            scrollToFirstError
            layout="vertical"
          >
            <Divider orientation="left">账号信息</Divider>
            <Form.Item
              name="username"
              label="用户名"
              rules={[
                { required: true, message: '请输入用户名' },
                { min: 3, message: '用户名至少3个字符' }
              ]}
            >
              <Input prefix={<UserOutlined />} placeholder="用户名" />
            </Form.Item>

            <Form.Item
              name="password"
              label="密码"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少6个字符' }
              ]}
              hasFeedback
            >
              <Input.Password prefix={<LockOutlined />} placeholder="密码" />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              label="确认密码"
              dependencies={['password']}
              hasFeedback
              rules={[
                { required: true, message: '请确认密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('两次输入的密码不一致'));
                  },
                }),
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="确认密码" />
            </Form.Item>

            <Divider orientation="left">个人信息</Divider>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="firstName"
                  label="名"
                  rules={[{ required: true, message: '请输入名字' }]}
                >
                  <Input placeholder="名字" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="lastName"
                  label="姓"
                  rules={[{ required: true, message: '请输入姓氏' }]}
                >
                  <Input placeholder="姓氏" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="email"
              label="邮箱"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '请输入有效的邮箱地址' }
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="邮箱" />
            </Form.Item>

            <Form.Item
              name="phone"
              label="手机号码"
              rules={[
                { required: true, message: '请输入手机号码' },
                { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码' }
              ]}
            >
              <Input prefix={<PhoneOutlined />} placeholder="手机号码" />
            </Form.Item>

            <Divider orientation="left">地址信息</Divider>
            <Form.Item
              name="address1"
              label="地址1"
              rules={[{ required: true, message: '请输入地址' }]}
            >
              <Input prefix={<HomeOutlined />} placeholder="地址1" />
            </Form.Item>

            <Form.Item
              name="address2"
              label="地址2 (可选)"
            >
              <Input prefix={<HomeOutlined />} placeholder="地址2 (可选)" />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="city"
                  label="城市"
                  rules={[{ required: true, message: '请输入城市' }]}
                >
                  <Input placeholder="城市" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="state"
                  label="省份/州"
                  rules={[{ required: true, message: '请输入省份/州' }]}
                >
                  <Input placeholder="省份/州" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="zip"
                  label="邮编"
                  rules={[{ required: true, message: '请输入邮编' }]}
                >
                  <Input placeholder="邮编" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="country"
                  label="国家"
                  rules={[{ required: true, message: '请输入国家' }]}
                >
                  <Input prefix={<EnvironmentOutlined />} placeholder="国家" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                className="register-form-button"
                loading={loading}
                block
              >
                注册
              </Button>
            </Form.Item>

            <div className="register-form-footer">
              已有账号? <Link to="/login">立即登录</Link>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default Register; 