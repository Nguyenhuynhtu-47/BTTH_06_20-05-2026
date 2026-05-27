import { useState } from 'react'
import { Button, Card, Form, Input, message, Typography } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import apiClient from '../utils/apiClient'

const { Title, Text } = Typography

function Register() {
  const [form] = Form.useForm()
  const navigate = useNavigate()
  const [step, setStep] = useState('register')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (values) => {
    try {
      setLoading(true)
      await apiClient.post('/api/auth/register', {
        email: values.email,
        password: values.password,
      })
      message.success('Đăng ký thành công. Vui lòng nhập OTP để kích hoạt.')
      setEmail(values.email)
      setStep('verify')
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          'Không thể đăng ký. Vui lòng thử lại.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (values) => {
    try {
      setLoading(true)
      await apiClient.post('/api/auth/verify-otp', {
        email,
        otp: values.otp,
      })
      message.success('Xác thực thành công. Vui lòng đăng nhập.')
      navigate('/login', { replace: true })
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          'Không thể xác thực OTP. Vui lòng thử lại.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <Card className="login-card" bordered={false}>
        <Text className="eyebrow">Tạo tài khoản mới</Text>
        <Title level={2}>Đăng ký</Title>
        <Text type="secondary">
          {step === 'register'
            ? 'Nhập email và mật khẩu để nhận OTP.'
            : `Nhập OTP đã gửi tới ${email}.`}
        </Text>

        {step === 'register' ? (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleRegister}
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

            <Form.Item
              label="Nhập lại mật khẩu"
              name="confirmPassword"
              dependencies={['password']}
              rules={[
                { required: true, message: 'Vui lòng xác nhận mật khẩu.' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve()
                    }
                    return Promise.reject(
                      new Error('Mật khẩu xác nhận không khớp.'),
                    )
                  },
                }),
              ]}
            >
              <Input.Password placeholder="••••••••" />
            </Form.Item>

            <Button type="primary" htmlType="submit" loading={loading} block>
              Gửi OTP
            </Button>
          </Form>
        ) : (
          <Form
            layout="vertical"
            onFinish={handleVerify}
            requiredMark={false}
            className="login-form"
          >
            <Form.Item
              label="OTP"
              name="otp"
              rules={[{ required: true, message: 'Vui lòng nhập OTP.' }]}
            >
              <Input placeholder="123456" maxLength={6} />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Xác thực
            </Button>
          </Form>
        )}

        <div className="auth-links">
          <Link to="/login">Quay lại đăng nhập</Link>
        </div>
      </Card>
    </div>
  )
}

export default Register
