import { Link } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import { useAuth } from '../components/context/AuthContext'

const defaultAvatar =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsZu7627RHnJ-PMBEN8hHXvOcevWPw2ve6ew&s'

function Profile() {
  const { profile, user, loading, error } = useAuth()

  return (
    <AppLayout className="profile-page">
      <div className="profile-main">
        <section className="profile-stack">
          <div className="profile-card profile-card--hero">
            <div className="profile-identity">
              <div className="profile-avatar">
                <img
                  src={profile?.avatar || defaultAvatar}
                  alt="Profile avatar"
                />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-ember">
                  Thông tin thành viên
                </p>
                <h2 className="text-2xl font-semibold">
                  {profile?.fullName || user?.fullName || user?.email || 'Thành viên'}
                </h2>
                <p className="text-sm text-black/60">
                  {profile?.email || user?.email}
                </p>
              </div>
            </div>
            <Link
              to="/profile/edit"
              className="profile-edit"
            >
              Chỉnh sửa hồ sơ
            </Link>
          </div>

          <div className="profile-card">
            <p className="profile-label">Điện thoại</p>
            <p className="profile-value">{profile?.phone || '---'}</p>
          </div>
          <div className="profile-card">
            <p className="profile-label">Địa chỉ</p>
            <p className="profile-value">{profile?.address || '---'}</p>
          </div>
          <div className="profile-card">
            <p className="profile-label">Vai trò</p>
            <p className="profile-value">
              {profile?.role || user?.role || 'USER'}
            </p>
          </div>
          <div className="profile-card">
            <p className="profile-label">Trạng thái</p>
            <p className="profile-value">
              {loading ? 'Đang tải...' : error || 'Đang hoạt động'}
            </p>
          </div>
        </section>
      </div>
    </AppLayout>
  )
}

export default Profile
