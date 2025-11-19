import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { Card } from '../components/Common/Card';
import { Input } from '../components/Common/Input';
import { Button } from '../components/Common/Button';
import { User, Mail, Phone, MapPin, Calendar } from 'lucide-react';

export function Profile() {
  const { user, updateUser } = useAuthStore((state) => ({
    user: state.user,
    updateUser: state.updateUser,
  }));

  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      // Update local store
      updateUser(formData);
      setMessage('Profile updated successfully!');
      setIsEditing(false);
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
    });
    setIsEditing(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">
          Profile Settings
        </h1>
        <p className="text-gray-400 mt-1">
          Manage your account information
        </p>
      </div>

      {/* Message Alert */}
      {message && (
        <div className={`p-4 rounded-lg ${
          message.includes('successfully')
            ? 'bg-green-900 text-green-200'
            : 'bg-red-900 text-red-200'
        }`}>
          {message}
        </div>
      )}

      {/* Profile Card */}
      <Card>
        {/* User Avatar & Name */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-700">
          <div className="w-20 h-20 rounded-full bg-blue-600 text-white flex items-center justify-center text-2xl font-bold">
            {user?.first_name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">
              {user?.first_name} {user?.last_name}
            </h2>
            <p className="text-gray-400">{user?.email}</p>
            <p className="text-sm text-gray-500 mt-1">
              Member since{' '}
              {user?.created_at
                ? new Date(user.created_at).toLocaleDateString()
                : 'Recently'}
            </p>
          </div>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          {/* Row 1: First and Last Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <User size={16} className="inline mr-2" />
                First Name
              </label>
              <Input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                disabled={!isEditing}
                className={!isEditing ? 'opacity-50' : ''}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Last Name
              </label>
              <Input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                disabled={!isEditing}
                className={!isEditing ? 'opacity-50' : ''}
              />
            </div>
          </div>

          {/* Row 2: Email */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <Mail size={16} className="inline mr-2" />
              Email Address
            </label>
            <Input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={!isEditing}
              className={!isEditing ? 'opacity-50' : ''}
            />
            <p className="text-xs text-gray-500 mt-1">
              Your email address is used for login
            </p>
          </div>

          {/* Row 3: Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <Phone size={16} className="inline mr-2" />
              Phone Number
            </label>
            <Input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+1 (555) 000-0000"
              disabled={!isEditing}
              className={!isEditing ? 'opacity-50' : ''}
            />
          </div>

          {/* Row 4: Address */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <MapPin size={16} className="inline mr-2" />
              Address
            </label>
            <Input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Your address"
              disabled={!isEditing}
              className={!isEditing ? 'opacity-50' : ''}
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-6 pt-6 border-t border-gray-700">
          {!isEditing ? (
            <Button
              onClick={() => setIsEditing(true)}
              variant="primary"
              className="flex-1"
            >
              Edit Profile
            </Button>
          ) : (
            <>
              <Button
                onClick={handleSave}
                variant="primary"
                disabled={isSaving}
                className="flex-1"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                onClick={handleCancel}
                variant="secondary"
                className="flex-1"
              >
                Cancel
              </Button>
            </>
          )}
        </div>
      </Card>

      {/* Additional Info */}
      <Card>
        <h3 className="text-lg font-bold text-white mb-4">Account Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-400">Account Type</p>
            <p className="text-lg font-semibold text-white mt-1">Individual</p>
          </div>
          <div className="p-4 bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-400">Account Status</p>
            <p className="text-lg font-semibold text-green-400 mt-1">✓ Active</p>
          </div>
          <div className="p-4 bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-400">Member Since</p>
            <p className="text-lg font-semibold text-white mt-1">
              {user?.created_at
                ? new Date(user.created_at).toLocaleDateString()
                : 'Recently'}
            </p>
          </div>
          <div className="p-4 bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-400">Last Updated</p>
            <p className="text-lg font-semibold text-white mt-1">
              {user?.updated_at
                ? new Date(user.updated_at).toLocaleDateString()
                : 'Never'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
