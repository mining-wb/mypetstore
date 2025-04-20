import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Row, Col, Typography, message, Table, Spin, Empty } from 'antd';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { orderApi } from '../../services/api';
import './index.less';

const { Title, Text } = Typography;

// 定义订单项接口
interface OrderItem {
  name?: string;
  price?: string | number;
  quantity: string | number;
  itemId?: string;
  unitPrice?: number;
  lineNumber?: number;
  orderId?: number;
  [key: string]: any;
}

const Order: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, clearCart } = useCart();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const onFinish = async (values: any) => {
    try {
      setLoading(true);
      
      if (!cart) {
        message.error('购物车为空，无法创建订单');
        setLoading(false);
        return;
      }
      
      // 准备订单行项目数据
      const lineItems = cart.items.map((item, index) => ({
        orderId: 0, // 先设置为0，后端会更新
        lineNumber: index + 1, // 确保行号唯一
        itemId: item.itemId,
        quantity: item.quantity,
        unitPrice: item.price
      }));
      
      // 假设账单地址与收货地址相同
      const orderData = {
        username: user?.username,
        lineItems: lineItems,
        totalPrice: cart.total,
        ...values,
        // 收货信息
        shipToFirstName: values.firstName,
        shipToLastName: values.lastName,
        // 账单信息（使用与收货地址相同的信息）
        billToFirstName: values.firstName,
        billToLastName: values.lastName,
        billAddress1: values.shipAddress1,
        billAddress2: values.shipAddress2 || '',
        billCity: values.shipCity,
        billState: values.shipState,
        billZip: values.shipZip,
        billCountry: values.shipCountry,
        // 订单状态
        status: 'P', // P表示Pending
        orderDate: new Date(),
        courier: 'UPS', // 默认快递方式
        locale: 'zh_CN'
      };

      console.log('提交订单数据:', orderData);
      
      const response = await orderApi.createOrder(orderData);
      console.log('订单创建API响应:', response);
      if (response && response.data) {
        console.log('订单详情数据:', response.data);
        
        // 处理可能不同的属性名
        const orderDetails = {
          ...response.data,
          id: response.data.orderId || response.data.id,
          userId: response.data.userId || response.data.username,
          items: response.data.lineItems || response.data.items || [],
        };
        
        console.log('处理后的订单对象:', orderDetails);
        setOrder(orderDetails);
        clearCart();
        message.success('订单创建成功！');
      } else {
        message.success('订单已提交，但未返回详细信息');
        // 导航回首页
        navigate('/');
      }
    } catch (error) {
      console.error('Failed to create order:', error);
      message.error('创建订单失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (order) {
    return (
      <div className="order-confirmation">
        <Card>
          <Title level={2}>订单确认</Title>
          <div className="order-info-section">
            <Title level={4}>订单基本信息</Title>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text strong>订单号：</Text>
                <Text>{order?.id || order?.orderId || '未分配'}</Text>
              </Col>
              <Col span={12}>
                <Text strong>下单时间：</Text>
                <Text>{order?.orderDate ? new Date(order.orderDate).toLocaleString() : '未知'}</Text>
              </Col>
              <Col span={12}>
                <Text strong>订单状态：</Text>
                <Text>{order?.status || 'P'}</Text>
              </Col>
              <Col span={12}>
                <Text strong>订单总额：</Text>
                <Text className="price">¥{(order?.totalPrice || 0).toFixed(2)}</Text>
              </Col>
            </Row>
          </div>

          <div className="order-info-section">
            <Title level={4}>用户信息</Title>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text strong>用户名：</Text>
                <Text>{order?.userId || order?.username || user?.username}</Text>
              </Col>
              <Col span={12}>
                <Text strong>邮箱：</Text>
                <Text>{order?.email || user?.email}</Text>
              </Col>
            </Row>
          </div>

          <div className="order-info-section">
            <Title level={4}>收货信息</Title>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text strong>收货人：</Text>
                <Text>{order?.shipToFirstName} {order?.shipToLastName}</Text>
              </Col>
              <Col span={24}>
                <Text strong>收货地址：</Text>
                <Text>
                  {order?.shipAddress1}
                  {order?.shipAddress2 ? `, ${order.shipAddress2}` : ''}
                  , {order?.shipCity}, {order?.shipState}, {order?.shipZip}, {order?.shipCountry}
                </Text>
              </Col>
            </Row>
          </div>

          <div className="order-info-section">
            <Title level={4}>支付信息</Title>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Text strong>支付方式：</Text>
                <Text>{order?.cardType}</Text>
              </Col>
              <Col span={12}>
                <Text strong>卡号：</Text>
                <Text>**** **** **** {order?.creditCard ? order.creditCard.slice(-4) : ''}</Text>
              </Col>
              <Col span={12}>
                <Text strong>有效期：</Text>
                <Text>{order?.expiryDate}</Text>
              </Col>
            </Row>
          </div>

          <div className="order-info-section">
            <Title level={4}>商品清单</Title>
            {(order?.items?.length > 0 || order?.lineItems?.length > 0) ? (
              <Table
                dataSource={(order?.items || order?.lineItems || []) as OrderItem[]}
                columns={[
                  {
                    title: '商品名称',
                    dataIndex: 'name',
                    key: 'name',
                    render: (text, record) => record.name || record.itemId || '未知商品',
                  },
                  {
                    title: '单价',
                    dataIndex: 'price',
                    key: 'price',
                    render: (price, record) => {
                      const priceValue = price || record.unitPrice;
                      return `¥${parseFloat(priceValue || '0').toFixed(2)}`;
                    },
                  },
                  {
                    title: '数量',
                    dataIndex: 'quantity',
                    key: 'quantity',
                  },
                  {
                    title: '小计',
                    key: 'subtotal',
                    render: (_, record: OrderItem) => {
                      const price = typeof record.price === 'string' 
                        ? parseFloat(record.price || '0') 
                        : (record.price || record.unitPrice || 0);
                      const quantity = typeof record.quantity === 'string' 
                        ? parseInt(record.quantity || '0', 10) 
                        : (record.quantity || 0);
                      return `¥${(price * quantity).toFixed(2)}`;
                    },
                  },
                ]}
                pagination={false}
              />
            ) : (
              <Empty description="暂无商品信息" />
            )}
          </div>

          <div className="order-actions">
            <Button type="primary" onClick={() => navigate('/home')}>
              返回商城
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="order-form">
      <Card>
        <Title level={2}>订单信息</Title>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            firstName: user?.firstName || '',
            lastName: user?.lastName || '',
            email: user?.email || '',
            phone: user?.phone || '',
          }}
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

          <Title level={4}>收货地址</Title>
          <Form.Item
            name="shipAddress1"
            label="地址行1"
            rules={[{ required: true, message: '请输入地址' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="shipAddress2"
            label="地址行2"
          >
            <Input />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="shipCity"
                label="城市"
                rules={[{ required: true, message: '请输入城市' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="shipState"
                label="省份"
                rules={[{ required: true, message: '请输入省份' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="shipZip"
                label="邮编"
                rules={[{ required: true, message: '请输入邮编' }]}
              >
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="shipCountry"
            label="国家"
            rules={[{ required: true, message: '请输入国家' }]}
          >
            <Input />
          </Form.Item>

          <Title level={4}>支付信息</Title>
          <Form.Item
            name="cardType"
            label="卡类型"
            rules={[{ required: true, message: '请选择卡类型' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="creditCard"
            label="卡号"
            rules={[
              { required: true, message: '请输入卡号' },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="expiryDate"
            label="有效期"
            rules={[
              { required: true, message: '请输入有效期' },
              { pattern: /^(0[1-9]|1[0-2])\/\d{2}$/, message: '请输入有效的有效期 (MM/YY)' },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              提交订单
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Order; 