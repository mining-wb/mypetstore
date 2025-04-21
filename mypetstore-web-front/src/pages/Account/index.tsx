import React, { useEffect, useState } from 'react';
import { Card, Tabs, Form, Input, Button, message, Table, Typography, Tag, Spin, Row, Col } from 'antd';
import { useAuth } from '../../contexts/AuthContext';
import { orderApi } from '../../services/api';
import './index.less';

const { Title, Text } = Typography;

interface Order {
  id: string;
  orderDate: string;
  totalPrice: number;
  status: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
}

interface OrderStatus {
  orderId: number;
  lineNum: number;
  timeStamp: string;
  status: string;
}

const Account: React.FC = () => {
  const { user, updateUserInfo } = useAuth();
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [orders, setOrders] = useState<OrderStatus[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        address1: user.address1,
        address2: user.address2,
        city: user.city,
        state: user.state,
        zip: user.zip,
        country: user.country
      });
    }
  }, [user, form]);

  useEffect(() => {
    const fetchOrders = async () => {
      if (user?.username) {
        setLoading(true);
        try {
          console.log("开始获取用户订单数据, 用户名:", user.username);
          const response = await orderApi.getUserOrders();
          console.log("API返回原始响应:", response);
          
          if (response && response.data) {
            const orderData = Array.isArray(response.data) ? response.data : [];
            console.log('处理后的订单数据:', orderData);
            setOrders(orderData);
          } else {
            console.error('获取订单数据格式异常:', response);
            setOrders([]);
          }
        } catch (error) {
          console.error('获取订单失败:', error);
          messageApi.error('获取订单失败，请重试！');
          setOrders([]);
        }
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, messageApi]);

  const onFinish = async (values: any) => {
    try {
      const success = await updateUserInfo({ ...values, username: user?.username });
      if (success) {
        messageApi.success('个人信息更新成功！');
      }
    } catch (error) {
      console.error('Error updating user info:', error);
      messageApi.error('更新失败，请重试！');
    }
  };

  const onPasswordFinish = async (values: any) => {
    if (values.newPassword !== values.confirmPassword) {
      messageApi.error('两次输入的密码不一致！');
      return;
    }
    try {
      // 直接使用明文密码
      const plainPassword = values.newPassword;
      console.log('正在更新密码');
      
      const success = await updateUserInfo({
        username: user?.username,
        password: plainPassword
      });
      if (success) {
        passwordForm.resetFields();
        messageApi.success('密码修改成功！');
      }
    } catch (error) {
      console.error('Error updating password:', error);
      messageApi.error('密码修改失败，请重试！');
    }
  };

  const columns = [
    {
      title: '订单号',
      dataIndex: 'orderId',
      key: 'orderId'
    },
    {
      title: '下单时间',
      dataIndex: 'timeStamp',
      key: 'timeStamp',
      render: (date: string) => date ? new Date(date).toLocaleString() : '未知时间',
    },
    {
      title: '商品数量',
      dataIndex: 'lineNum',
      key: 'lineNum',
      render: (lineNum: number) => lineNum || 0,
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: Record<string, { color: string; text: string }> = {
          PENDING: { color: 'orange', text: '待处理' },
          PROCESSING: { color: 'blue', text: '处理中' },
          SHIPPED: { color: 'green', text: '已发货' },
          DELIVERED: { color: 'success', text: '已送达' },
          CANCELLED: { color: 'red', text: '已取消' },
        };
        const statusInfo = status && statusMap[status] ? statusMap[status] : { color: 'default', text: status || '未知状态' };
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
      },
    }
  ];

  if (!user) {
    return <div>请先登录</div>;
  }

  return (
    <div className="account-page">
      {contextHolder}
      <Card>
        <Title level={2}>我的账户</Title>
        <Tabs 
          defaultActiveKey="1"
          items={[
            {
              key: '1',
              label: '个人信息',
              children: (
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={onFinish}
                  className="account-form"
                >
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="firstName"
                        label="名字"
                        rules={[{ required: true, message: '请输入名字' }]}
                      >
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        name="lastName"
                        label="姓氏"
                        rules={[{ required: true, message: '请输入姓氏' }]}
                      >
                        <Input />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item
                    name="email"
                    label="邮箱"
                    rules={[
                      { required: true, message: '请输入邮箱' },
                      { type: 'email', message: '请输入有效的邮箱地址' },
                    ]}
                  >
                    <Input />
                  </Form.Item>

                  <Form.Item
                    name="phone"
                    label="电话"
                    rules={[
                      { required: true, message: '请输入电话' },
                      { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' },
                    ]}
                  >
                    <Input />
                  </Form.Item>

                  <Form.Item
                    name="address1"
                    label="地址行1"
                    rules={[{ required: true, message: '请输入地址' }]}
                  >
                    <Input />
                  </Form.Item>

                  <Form.Item
                    name="address2"
                    label="地址行2"
                  >
                    <Input />
                  </Form.Item>

                  <Row gutter={16}>
                    <Col span={8}>
                      <Form.Item
                        name="city"
                        label="城市"
                        rules={[{ required: true, message: '请输入城市' }]}
                      >
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        name="state"
                        label="省份"
                        rules={[{ required: true, message: '请输入省份' }]}
                      >
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        name="zip"
                        label="邮编"
                        rules={[{ required: true, message: '请输入邮编' }]}
                      >
                        <Input />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item
                    name="country"
                    label="国家"
                    rules={[{ required: true, message: '请输入国家' }]}
                  >
                    <Input />
                  </Form.Item>

                  <Form.Item>
                    <Button type="primary" htmlType="submit">
                      更新个人信息
                    </Button>
                  </Form.Item>
                </Form>
              )
            },
            {
              key: '2',
              label: '修改密码',
              children: (
                <Form
                  form={passwordForm}
                  layout="vertical"
                  onFinish={onPasswordFinish}
                  className="password-form"
                >
                  <Form.Item
                    name="currentPassword"
                    label="当前密码"
                    rules={[{ required: true, message: '请输入当前密码' }]}
                  >
                    <Input.Password />
                  </Form.Item>

                  <Form.Item
                    name="newPassword"
                    label="新密码"
                    rules={[
                      { required: true, message: '请输入新密码' },
                      { min: 6, message: '密码至少6个字符' },
                    ]}
                  >
                    <Input.Password />
                  </Form.Item>

                  <Form.Item
                    name="confirmPassword"
                    label="确认新密码"
                    dependencies={['newPassword']}
                    rules={[
                      { required: true, message: '请确认新密码' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('newPassword') === value) {
                            return Promise.resolve();
                          }
                          return Promise.reject('两次输入的密码不一致！');
                        },
                      }),
                    ]}
                  >
                    <Input.Password />
                  </Form.Item>

                  <Form.Item>
                    <Button type="primary" htmlType="submit">
                      修改密码
                    </Button>
                  </Form.Item>
                </Form>
              )
            },
            {
              key: '3',
              label: '我的订单',
              children: loading ? (
                <div style={{ textAlign: 'center', padding: '50px' }}>
                  <Spin size="large" />
                </div>
              ) : (
                <Table
                  columns={columns}
                  dataSource={orders || []}
                  rowKey={(record) => `${record.orderId}_${record.lineNum}`}
                  pagination={{ pageSize: 10 }}
                  locale={{ emptyText: '暂无订单' }}
                />
              )
            }
          ]}
        />
      </Card>
    </div>
  );
};

export default Account; 