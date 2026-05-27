import { useEffect } from 'react'
import { Button, Card, Form, Input, message, Typography } from 'antd'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { clearAuthError, login } from '../store/authSlice'

const { Title, Text } = Typography

function Login() {
  const [form] = Form.useForm()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { token, loading, error } = useSelector((state) => state.auth)

  useEffect(() => {
    if (token) {
      navigate('/home', { replace: true })
    }
  }, [token, navigate])

  useEffect(() => {
    if (error) {
      message.error(error)
      dispatch(clearAuthError())
    }
  }, [error, dispatch])

  const handleFinish = async (values) => {
    const result = await dispatch(login(values))
    if (login.fulfilled.match(result)) {
      message.success('Đăng nhập thành công.')
      const role = result.payload?.user?.role
      navigate(role === 'ADMIN' ? '/admin/orders' : '/home', { replace: true })
    }
  }

  return (
    <div className="login-page">
      <Card className="login-card" bordered={false}>
        <Text className="eyebrow">Chào mừng bạn quay lại</Text>
        <Title level={2}>Đăng nhập</Title>
        <Text type="secondary">
          Đăng nhập để vào cửa hàng thành viên.
        </Text>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          requiredMark={false}
          className="login-form"
        >
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Vui lòng nhập email.' },
              { type: 'email', message: 'Email không hợp lệ.' },
            ]}
          >
            <Input placeholder="you@example.com" />
          </Form.Item>

          <Form.Item
            label="Mật khẩu"
            name="password"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu.' }]}
          >
            <Input.Password placeholder="••••••••" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
          >
            Đăng nhập
          </Button>
        </Form>

        <div className="auth-links">
          <Link to="/forgot-password">Quên mật khẩu?</Link>
          <Link to="/register">Tạo tài khoản mới</Link>
        </div>
      </Card>
    </div>
  )
}

export default Login
