import { ArrowLeft, BookOpen, Check, Eye, EyeOff, Lock, Mail, School, Sparkles, User, Users, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { registerUser } from '../../services/userService';
// Password strength checker
const getPasswordStrength = (password: string): { strength: number; label: string; color: string } => {
  let strength = 0;
  
  if (password.length >= 8) strength++;
  if (password.length >= 12) strength++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
  if (/\d/.test(password)) strength++;
  if (/[^a-zA-Z\d]/.test(password)) strength++;
  
  if (strength <= 1) return { strength: 1, label: 'อ่อน', color: 'bg-red-400' };
  if (strength <= 3) return { strength: 2, label: 'ปานกลาง', color: 'bg-yellow-400' };
  return { strength: 3, label: 'แข็งแรง', color: 'bg-emerald-400' };
};

export default function TeacherRegistrationScreen() {

  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    school: '',
    acceptTerms: false
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const passwordStrength = getPasswordStrength(formData.password);
  
  const handleSubmit = async () => {
  const newErrors: Record<string, string> = {};

  if (!formData.fullName) newErrors.fullName = 'กรุณากรอกชื่อ-นามสกุล';
  if (!formData.email) newErrors.email = 'กรุณากรอกอีเมล';
  if (!formData.password) newErrors.password = 'กรุณากรอกรหัสผ่าน';
  if (formData.password && formData.password.length < 8) {
    newErrors.password = 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร';
  }
  if (formData.password !== formData.confirmPassword) {
    newErrors.confirmPassword = 'รหัสผ่านไม่ตรงกัน';
  }
  if (!formData.school) newErrors.school = 'กรุณากรอกชื่อโรงเรียน';
  if (!formData.acceptTerms) newErrors.acceptTerms = 'กรุณายอมรับเงื่อนไขการใช้งาน';

  setErrors(newErrors);

  if (Object.keys(newErrors).length === 0) {
    try {
      const registerRequest = {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        school: formData.school,
        acceptedTerms: formData.acceptTerms,
      };

      await registerUser(registerRequest);

      setFormData({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        school: '',
        acceptTerms: false
      });

      alert('ลงทะเบียนสำเร็จ!');
      navigate("/signin");
    } catch (error: any) {
      alert(
        error?.response?.data?.message ||
        error.message ||
        'เกิดข้อผิดพลาดในการสมัคร'
      );
    }
  }
};
  
  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-sky-50 via-emerald-50 to-amber-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Decorative floating elements - hidden on mobile */}
      <div className="hidden sm:block absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-16 left-16 animate-bounce">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-sky-200 rounded-full opacity-40 blur-xl" />
        </div>
        <div className="absolute top-32 right-24 animate-pulse">
          <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-amber-300 opacity-60" />
        </div>
        <div className="absolute bottom-32 left-24 animate-bounce" style={{ animationDelay: '0.7s' }}>
          <BookOpen className="w-8 h-8 md:w-10 md:h-10 text-emerald-300 opacity-50" />
        </div>
        <div className="absolute bottom-16 right-16 animate-pulse" style={{ animationDelay: '1.2s' }}>
          <Users className="w-6 h-6 md:w-8 md:h-8 text-sky-300 opacity-50" />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-lg">
        {/* Main Card */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-8 md:p-10">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8">
            {/* School building illustration */}
            <div className="mb-4 sm:mb-6 flex justify-center">
              <div className="relative">
                <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 bg-gradient-to-br from-sky-400 to-emerald-400 rounded-2xl flex items-center justify-center shadow-xl transform rotate-3">
                  <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 transform -rotate-3">
                    {/* School building */}
                    <rect x="20" y="40" width="60" height="40" fill="#FFF" rx="2" />
                    <polygon points="10,40 50,20 90,40" fill="#4ADE80" />
                    <rect x="45" y="60" width="10" height="20" fill="#60A5FA" />
                    <rect x="30" y="50" width="10" height="10" fill="#60A5FA" />
                    <rect x="60" y="50" width="10" height="10" fill="#60A5FA" />
                    {/* Flag */}
                    <rect x="48" y="10" width="2" height="15" fill="#94A3B8" />
                    <polygon points="50,10 65,13 50,16" fill="#F87171" />
                  </svg>
                </div>
                {/* Decorative elements */}
                <div className="absolute -top-2 -right-2 w-5 h-5 sm:w-6 sm:h-6 bg-yellow-300 rounded-full animate-bounce" />
                <div className="absolute -bottom-1 -left-1 w-3 h-3 sm:w-4 sm:h-4 bg-pink-300 rounded-full animate-pulse" />
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
              สร้างบัญชีใหม่ 🌟
            </h1>
          </div>

          {/* Registration Form */}
          <div className="space-y-4 sm:space-y-5">
            {/* Full Name Input */}
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                ชื่อ-นามสกุล
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                </div>
                <input
                  id="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  className={`block w-full pl-9 sm:pl-10 pr-3 py-2.5 sm:py-3 border-2 rounded-lg sm:rounded-xl 
                           focus:ring-4 focus:ring-sky-100 focus:border-sky-400 
                           transition-all duration-200 text-sm sm:text-base
                           ${errors.fullName ? 'border-red-300' : 'border-gray-200'}`}
                  placeholder="ครูสมศรี ใจดี"
                />
              </div>
              {errors.fullName && <p className="mt-1 text-xs sm:text-sm text-red-500">{errors.fullName}</p>}
            </div>

            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                อีเมล
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`block w-full pl-9 sm:pl-10 pr-3 py-2.5 sm:py-3 border-2 rounded-lg sm:rounded-xl 
                           focus:ring-4 focus:ring-sky-100 focus:border-sky-400 
                           transition-all duration-200 text-sm sm:text-base
                           ${errors.email ? 'border-red-300' : 'border-gray-200'}`}
                  placeholder="teacher@school.com"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs sm:text-sm text-red-500">{errors.email}</p>}
            </div>

            {/* Password Input with Strength Indicator */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                รหัสผ่าน
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className={`block w-full pl-9 sm:pl-10 pr-10 sm:pr-12 py-2.5 sm:py-3 border-2 rounded-lg sm:rounded-xl 
                           focus:ring-4 focus:ring-sky-100 focus:border-sky-400 
                           transition-all duration-200 text-sm sm:text-base
                           ${errors.password ? 'border-red-300' : 'border-gray-200'}`}
                  placeholder="อย่างน้อย 8 ตัวอักษร"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs sm:text-sm text-red-500">{errors.password}</p>}
              
              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-600">ความแข็งแรงรหัสผ่าน:</span>
                    <span className={`text-xs font-medium ${
                      passwordStrength.strength === 1 ? 'text-red-600' :
                      passwordStrength.strength === 2 ? 'text-yellow-600' :
                      'text-emerald-600'
                    }`}>
                      {passwordStrength.label}
                    </span>
                  </div>
                  <div className="flex space-x-1">
                    {[1, 2, 3].map((level) => (
                      <div
                        key={level}
                        className={`h-1.5 sm:h-2 flex-1 rounded-full transition-all duration-300 ${
                          level <= passwordStrength.strength
                            ? passwordStrength.color
                            : 'bg-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="mt-2 text-xs text-gray-500 space-y-0.5 sm:space-y-1">
                    <p className="flex items-center">
                      {formData.password.length >= 8 ? 
                        <Check className="w-3 h-3 text-emerald-500 mr-1" /> : 
                        <X className="w-3 h-3 text-gray-300 mr-1" />
                      }
                      ใช้อย่างน้อย 8 ตัวอักษร
                    </p>
                    <p className="flex items-center">
                      {/[a-z]/.test(formData.password) && /[A-Z]/.test(formData.password) ? 
                        <Check className="w-3 h-3 text-emerald-500 mr-1" /> : 
                        <X className="w-3 h-3 text-gray-300 mr-1" />
                      }
                      ใช้ทั้งตัวพิมพ์เล็กและใหญ่
                    </p>
                    <p className="flex items-center">
                      {/\d/.test(formData.password) ? 
                        <Check className="w-3 h-3 text-emerald-500 mr-1" /> : 
                        <X className="w-3 h-3 text-gray-300 mr-1" />
                      }
                      ใช้ตัวเลขอย่างน้อย 1 ตัว
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password Input */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                ยืนยันรหัสผ่าน
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                </div>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  className={`block w-full pl-9 sm:pl-10 pr-10 sm:pr-12 py-2.5 sm:py-3 border-2 rounded-lg sm:rounded-xl 
                           focus:ring-4 focus:ring-sky-100 focus:border-sky-400 
                           transition-all duration-200 text-sm sm:text-base
                           ${errors.confirmPassword ? 'border-red-300' : 'border-gray-200'}`}
                  placeholder="กรอกรหัสผ่านอีกครั้ง"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && <p className="mt-1 text-xs sm:text-sm text-red-500">{errors.confirmPassword}</p>}
            </div>

            {/* School Input */}
            <div>
              <label htmlFor="school" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                โรงเรียน
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <School className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                </div>
                <input
                  id="school"
                  type="text"
                  value={formData.school}
                  onChange={(e) => handleInputChange('school', e.target.value)}
                  className={`block w-full pl-9 sm:pl-10 pr-3 py-2.5 sm:py-3 border-2 rounded-lg sm:rounded-xl 
                           focus:ring-4 focus:ring-sky-100 focus:border-sky-400 
                           transition-all duration-200 text-sm sm:text-base
                           ${errors.school ? 'border-red-300' : 'border-gray-200'}`}
                  placeholder="โรงเรียนอนุบาลสุขใจ"
                />
              </div>
              {errors.school && <p className="mt-1 text-xs sm:text-sm text-red-500">{errors.school}</p>}
            </div>

            {/* Terms and Conditions */}
            <div>
              <label className="flex items-start cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.acceptTerms}
                  onChange={(e) => handleInputChange('acceptTerms', e.target.checked)}
                  className="w-4 h-4 text-sky-500 border-2 border-gray-300 rounded 
                           focus:ring-sky-400 focus:ring-offset-0 transition-colors mt-0.5"
                />
                <span className="ml-2 text-xs sm:text-sm text-gray-600">
                  ฉันยอมรับ{' '}
                  <a href="#" className="text-sky-600 hover:text-sky-700 hover:underline">
                    เงื่อนไขการใช้งาน
                  </a>
                  {' '}และ{' '}
                  <a href="#" className="text-sky-600 hover:text-sky-700 hover:underline">
                    นโยบายความเป็นส่วนตัว
                  </a>
                </span>
              </label>
              {errors.acceptTerms && <p className="mt-1 text-xs sm:text-sm text-red-500">{errors.acceptTerms}</p>}
            </div>

            {/* Register Button */}
            <button
              onClick={handleSubmit}
              className="w-full bg-gradient-to-r from-sky-500 to-emerald-500 text-white 
                       font-semibold py-3 sm:py-3.5 px-4 rounded-lg sm:rounded-xl hover:from-sky-600 hover:to-emerald-600 
                       focus:outline-none focus:ring-4 focus:ring-sky-200 
                       transform transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]
                       shadow-lg hover:shadow-xl text-sm sm:text-base"
            >
              ลงทะเบียน
            </button>

            {/* Social Registration Options */}
            <div className="grid grid-cols-2 gap-3">
              {/* Empty for now, keeping structure */}
            </div>
          </div>

          {/* Back to Login Link */}
          <div className="mt-4 sm:mt-2 text-center">
            <a href="/signin" className="inline-flex items-center text-xs sm:text-sm font-medium text-sky-600 hover:text-sky-700 hover:underline">
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
              กลับไปหน้าเข้าสู่ระบบ
            </a>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mt-6 sm:mt-8 text-center">
          <div className="flex justify-center space-x-4 sm:space-x-6 md:space-x-8">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-1.5 sm:mb-2">
                <Check className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
              </div>
              <span className="text-xs text-gray-600">ทดลองใช้ฟรี 30 วัน</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-sky-100 rounded-full flex items-center justify-center mb-1.5 sm:mb-2">
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-sky-600" />
              </div>
              <span className="text-xs text-gray-600">จัดการได้ 5 ห้องเรียน</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-100 rounded-full flex items-center justify-center mb-1.5 sm:mb-2">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600" />
              </div>
              <span className="text-xs text-gray-600">ฟีเจอร์ครบครัน</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}