import { useEffect } from 'react'
import {
  Button,
  Card,
  Form,
  Input,
  message,
  Space,
  Spin,
  Typography,
} from 'antd'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import { fetchProfile, updateProfile } from '../store/profileSlice'

const { Title, Text } = Typography

const defaultAvatar =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsZu7627RHnJ-PMBEN8hHXvOcevWPw2ve6ew&s'

function EditProfile() {
  const [form] = Form.useForm()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { data, loading, error, lastUpdatedAt } = useSelector(
    (state) => state.profile,
  )

  useEffect(() => {
    dispatch(fetchProfile())
  }, [dispatch])

  useEffect(() => {
    if (!data) return
    form.setFieldsValue({
      fullName: data.fullName || '',
      phone: data.phone || '',
      address: data.address || '',
      avatar: data.avatar || '',
      email: data.email || '',
      role: data.role || '',
    })
  }, [data, form])

  useEffect(() => {
    if (error) {
      message.error(error)
    }
  }, [error])

  const handleFinish = async (values) => {
    const payload = {
      fullName: values.fullName,
      phone: values.phone,
      address: values.address,
      avatar: values.avatar,
    }

    const result = await dispatch(updateProfile(payload))
    if (updateProfile.fulfilled.match(result)) {
      message.success('Cập nhật hồ sơ thành công.')
    }
  }

  const avatarUrl = form.getFieldValue('avatar') || data?.avatar || defaultAvatar


  const handleCancel = () => {
    navigate('/profile')
  }

  return (
    <AppLayout className="edit-profile-page">
      <div className="edit-profile">
      <header className="edit-profile__hero">
        <div>
          <Text className="eyebrow">Trung tâm tài khoản</Text>
          <Title level={1}>Chỉnh sửa hồ sơ</Title>
          <Text type="secondary">
            Cập nhật thông tin để nhận hỗ trợ nhanh hơn.
          </Text>
        </div>
        <div className="edit-profile__hero-actions">
          <div className="edit-profile__hero-card">
            <Text className="label">Cập nhật gần nhất</Text>
            <Text className="value">
              {lastUpdatedAt
                ? new Date(lastUpdatedAt).toLocaleString()
                : 'Chưa cập nhật'}
            </Text>
          </div>
          <div className="edit-profile__hero-buttons">
            <Button type="default" onClick={() => navigate('/home')}>
              Trang chủ
            </Button>
            <Button type="default" onClick={() => navigate('/profile')}>
              Hồ sơ
            </Button>
          </div>
        </div>
      </header>

      <div className="edit-profile__grid">
        <Card className="profile-card">
          <div className="profile-card__avatar">
            <img src={avatarUrl} alt="Profile avatar" />
          </div>
          <Title level={4}>{data?.fullName || 'Họ và tên'}</Title>
          <Text type="secondary">{data?.email || 'email@example.com'}</Text>
          <div className="profile-card__meta">
            <div>
              <Text className="label">Vai trò</Text>
              <Text>{data?.role || 'USER'}</Text>
            </div>
            <div>
              <Text className="label">Điện thoại</Text>
              <Text>{data?.phone || '---'}</Text>
            </div>
            <div>
              <Text className="label">Địa chỉ</Text>
              <Text>{data?.address || '---'}</Text>
            </div>
          </div>
        </Card>

        <Card className="profile-form" title="Thông tin cá nhân">
          <Spin spinning={loading}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleFinish}
              requiredMark={false}
            >
              <Form.Item label="Họ và tên" name="fullName">
                <Input placeholder="Nhập họ và tên" />
              </Form.Item>

              <Form.Item label="Email" name="email">
                <Input disabled placeholder="email@example.com" />
              </Form.Item>

              <Form.Item label="Điện thoại" name="phone">
                <Input placeholder="Nhập số điện thoại" />
              </Form.Item>

              <Form.Item label="Địa chỉ" name="address">
                <Input.TextArea
                  rows={3}
                  placeholder="Số nhà, đường, quận/huyện"
                />
              </Form.Item>

              <Form.Item label="Đường dẫn ảnh" name="avatar">
                <Input placeholder="https://" />
              </Form.Item>

              <Form.Item label="Vai trò" name="role">
                <Input disabled placeholder="USER" />
              </Form.Item>

              <Space className="profile-form__actions">
                <Button htmlType="button" onClick={handleCancel}>
                  Hủy
                </Button>
                <Button type="primary" htmlType="submit">
                  Lưu thay đổi
                </Button>
              </Space>
            </Form>
          </Spin>
        </Card>
      </div>
      </div>
    </AppLayout>
  )
}

export default EditProfile
