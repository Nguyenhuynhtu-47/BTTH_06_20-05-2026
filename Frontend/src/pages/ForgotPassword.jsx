import { useState } from 'react'
import { Button, Card, Form, Input, message, Typography } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import apiClient from '../utils/apiClient'

const { Title, Text } = Typography

function ForgotPassword() {
  const [form] = Form.useForm()
  const navigate = useNavigate()
  const [step, setStep] = useState('request')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRequest = async (values) => {
    try {
      setLoading(true)
      await apiClient.post('/api/auth/forgot-password', {
        email: values.email,
      })
      message.success('Đã gửi OTP. Vui lòng kiểm tra email.')
      setEmail(values.email)
      setStep('reset')
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          'Không thể gửi OTP. Vui lòng thử lại.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (values) => {
    try {
      setLoading(true)
      await apiClient.post('/api/auth/reset-password', {
        email,
        otp: values.otp,
        password: values.password,
      })
      message.success('Đặt lại mật khẩu thành công. Vui lòng đăng nhập.')
      navigate('/login', { replace: true })
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          'Không thể đặt lại mật khẩu. Vui lòng thử lại.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <Card className="login-card" bordered={false}>
        <Text className="eyebrow">Hỗ trợ tài khoản</Text>
        <Title level={2}>Quên mật khẩu</Title>
        <Text type="secondary">
          {step === 'request'
            ? 'Nhập email để nhận OTP.'
            : `Nhập OTP đã gửi tới ${email}.`}
        </Text>

        {step === 'request' ? (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleRequest}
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

            <Button type="primary" htmlType="submit" loading={loading} block>
              Gửi OTP
            </Button>
          </Form>
        ) : (
          <Form
            layout="vertical"
            onFinish={handleReset}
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

            <Form.Item
              label="Mật khẩu mới"
              name="password"
              rules={[{ required: true, message: 'Vui lòng nhập mật khẩu mới.' }]}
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
              Đặt lại mật khẩu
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

export default ForgotPassword
