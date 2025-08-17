import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Heart,
  Loader2,
  Lock,
  Mail,
  Users
} from "lucide-react";
import { useState } from "react";
import { loginUser } from "../../services/userService";


export default function TeacherLoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "", general: "" });
  const [successMessage, setSuccessMessage] = useState("");

  const validateForm = () => {
    const newErrors = { email: "", password: "", general: "" };
    let isValid = true;

    // Email validation
    if (!email.trim()) {
      newErrors.email = "กรุณากรอกอีเมล";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "รูปแบบอีเมลไม่ถูกต้อง";
      isValid = false;
    }

    // Password validation
    if (!password.trim()) {
      newErrors.password = "กรุณากรอกรหัสผ่าน";
      isValid = false;
    } else if (password.length < 6) {
      newErrors.password = "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

//   const handleSubmit = async (e: React.FormEvent) => {
//   e.preventDefault();
//   try {
//     const res = await loginUser({ email, password });
//     const token = res.data.token;
//     localStorage.setItem("token", token);
//     if(token != null){
//       navigate("/");
//     }else{
//        alert("เข้าสู่ระบบไม่สำเร็จ!");
//     }
//   } catch (err: any) {
//     alert(err.response?.data?.message || "เข้าสู่ระบบไม่สำเร็จ");
//   }
// };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous messages
    setErrors({ email: "", password: "", general: "" });
    setSuccessMessage("");

    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      const res = await loginUser({ email, password });
      const token = res.data.token;
      
      if (token) {
        // Store token and remember me preference
        localStorage.setItem("token", token);
        if (rememberMe) {
          localStorage.setItem("rememberedEmail", email);
        } else {
          localStorage.removeItem("rememberedEmail");
        }
        
        setSuccessMessage("เข้าสู่ระบบสำเร็จ! กำลังนำทางไปหน้าหลัก...");
        
        // Simulate navigation after success
        setTimeout(() => {
          console.log("Navigate to home page");
           window.location.href = "/";
        }, 1500);
      }
    } catch (err:any) {
      setErrors({
        ...errors,
        general: err.response?.data?.message || "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"
      });
      setIsLoading(false);
    }
  };

  // Clear individual field errors on change
  const handleEmailChange = (e:any) => {
    setEmail(e.target.value);
    if (errors.email) {
      setErrors({ ...errors, email: "" });
    }
  };

  const handlePasswordChange = (e:any) => {
    setPassword(e.target.value);
    if (errors.password) {
      setErrors({ ...errors, password: "" });
    }
  };
  
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50 flex items-center justify-center p-4">
      {/* Decorative floating icons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 animate-bounce">
          <BookOpen className="w-8 h-8 text-emerald-300 opacity-60" />
        </div>
        <div className="absolute top-20 right-20 animate-pulse">
          <GraduationCap className="w-10 h-10 text-blue-300 opacity-60" />
        </div>
        <div
          className="absolute bottom-20 left-20 animate-bounce"
          style={{ animationDelay: "0.5s" }}
        >
          <Users className="w-8 h-8 text-purple-300 opacity-60" />
        </div>
        <div
          className="absolute bottom-10 right-10 animate-pulse"
          style={{ animationDelay: "1s" }}
        >
          <Heart className="w-6 h-6 text-pink-300 opacity-60" />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Main Card */}
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 md:p-10">
          {/* Header with illustration */}
          <div className="text-center mb-8">
            {/* Cute teacher illustration using SVG */}
            <div className="mb-6 flex justify-center">
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                  <svg viewBox="0 0 100 100" className="w-20 h-20">
                    {/* Simple teacher illustration */}
                    <circle cx="50" cy="35" r="15" fill="#FDB99B" />
                    <path d="M35 50 Q50 60 65 50" fill="#4C1D95" />
                    <circle cx="45" cy="35" r="2" fill="#333" />
                    <circle cx="55" cy="35" r="2" fill="#333" />
                    <path
                      d="M45 42 Q50 45 55 42"
                      fill="none"
                      stroke="#333"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path d="M30 30 Q50 20 70 30" fill="#8B5CF6" />
                    {/* Glasses */}
                    <path
                      d="M38 34 L42 34 M58 34 L62 34 M42 34 Q50 32 58 34"
                      fill="none"
                      stroke="#333"
                      strokeWidth="2"
                    />
                    <circle
                      cx="45"
                      cy="35"
                      r="6"
                      fill="none"
                      stroke="#333"
                      strokeWidth="2"
                    />
                    <circle
                      cx="55"
                      cy="35"
                      r="6"
                      fill="none"
                      stroke="#333"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
                {/* Small decorative elements */}
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-300 rounded-full animate-ping" />
                <div className="absolute -bottom-1 -left-1 w-4 h-4 bg-pink-300 rounded-full animate-pulse" />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              ยินดีต้อนรับคุณครู! 👋
            </h1>
          </div>

          {/* Alert Messages */}
          {errors.general && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{errors.general}</p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                อีเมล
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  className={`block w-full pl-10 pr-3 py-3 border-2 rounded-xl 
                           focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 
                           transition-all duration-200 text-base
                           ${errors.email ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : 'border-gray-200'}`}
                  placeholder="teacher@school.com"
                  disabled={isLoading}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                รหัสผ่าน
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={handlePasswordChange}
                  className={`block w-full pl-10 pr-12 py-3 border-2 rounded-xl 
                           focus:ring-4 focus:ring-emerald-100 focus:border-emerald-400 
                           transition-all duration-200 text-base
                           ${errors.password ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : 'border-gray-200'}`}
                  placeholder="••••••••"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.password}
                </p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-emerald-500 border-2 border-gray-300 rounded 
                           focus:ring-emerald-400 focus:ring-offset-0 transition-colors"
                  disabled={isLoading}
                />
                <span className="ml-2 text-sm text-gray-600">จดจำฉัน</span>
              </label>
              <a
                href="#"
                className="text-sm text-emerald-600 hover:text-emerald-700 hover:underline"
              >
                ลืมรหัสผ่าน?
              </a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white 
                         font-semibold py-3.5 px-4 rounded-xl hover:from-emerald-600 hover:to-emerald-700 
                         focus:outline-none focus:ring-4 focus:ring-emerald-200 
                         transform transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]
                         shadow-lg hover:shadow-xl text-base flex items-center justify-center
                         ${isLoading ? 'opacity-75 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  กำลังเข้าสู่ระบบ...
                </>
              ) : (
                'เข้าสู่ระบบ'
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-600">
            ยังไม่มีบัญชี?{" "}
            <a
              href="/signup"
              className="font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
            >
              ลงทะเบียนเลย!
            </a>
          </p>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-4 px-4">
          <div className="text-center">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-md hover:shadow-lg transition-shadow">
              <Users className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-xs text-gray-600">เช็คชื่อง่าย</p>
            </div>
          </div>
          <div className="text-center">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-md hover:shadow-lg transition-shadow">
              <BookOpen className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <p className="text-xs text-gray-600">ให้คะแนนสะดวก</p>
            </div>
          </div>
          <div className="text-center">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-md hover:shadow-lg transition-shadow">
              <Heart className="w-8 h-8 text-pink-500 mx-auto mb-2" />
              <p className="text-xs text-gray-600">ติดตามพฤติกรรม</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}