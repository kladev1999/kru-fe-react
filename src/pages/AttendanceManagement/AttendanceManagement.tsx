import { AnimatePresence, motion } from 'framer-motion';
import React, { useCallback, useEffect, useState } from 'react';
import { FaCheck, FaChevronLeft, FaChevronRight, FaEnvelopeOpen, FaSave, FaSchool, FaThermometerHalf, FaTimes, FaUser } from 'react-icons/fa';

type Student = {
  id: string;
  name: string;
  number?: number;
  profileImage?: string;
};

type AttendanceStatus = 'present' | 'absent' | 'leave' | 'sick';

type AttendanceRecord = {
  studentId: string;
  status: AttendanceStatus;
  comment?: string;
};

const rooms = [
  'ป.1/1', 'ป.1/2', 'ป.1/3',
  'ป.2/1', 'ป.2/2', 
  'ป.3/1', 'ป.3/2',
  'ป.4/1', 'ป.4/2',
  'ป.5/1', 'ป.5/2',
  'ป.6/1', 'ป.6/2',
  'ม.1/1', 'ม.1/2',
  'ม.2/1', 'ม.2/2',
  'ม.3/1', 'ม.3/2',
  'ม.4/1', 'ม.4/2',
  'ม.5/1', 'ม.5/2',
  'ม.6/1', 'ม.6/2'
];

const mockStudents: Record<string, Student[]> = {
  'ป.1/1': [
    { id: '1', name: 'เด็กชายสมชาย ใจดี', number: 1 },
    { id: '2', name: 'เด็กหญิงสมหญิง สวยงาม', number: 2 },
    { id: '3', name: 'เด็กชายสมหมาย ขยันเรียน', number: 3 }
  ],
  'ป.2/1': [
    { id: '4', name: 'เด็กหญิงสวยใส น่ารัก', number: 1 },
    { id: '5', name: 'เด็กชายเก่งดี มีปัญญา', number: 2 }
  ]
};

const AttendanceSystem: React.FC = () => {
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [currentStudentIndex, setCurrentStudentIndex] = useState(0);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [comment, setComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Load students when room is selected
  useEffect(() => {
    if (selectedRoom) {
      setIsLoading(true);
      // Simulate API call
      setTimeout(() => {
        setStudents(mockStudents[selectedRoom] || []);
        setCurrentStudentIndex(0);
        setAttendanceRecords([]);
        setComment('');
        setIsLoading(false);
      }, 800);
    }
  }, [selectedRoom]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        handlePrevious();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStudentIndex, students.length]);

  const handleStatusChange = useCallback((status: AttendanceStatus) => {
    const currentStudent = students[currentStudentIndex];
    if (!currentStudent) return;

    const updatedRecords = attendanceRecords.filter(
      record => record.studentId !== currentStudent.id
    );

    setAttendanceRecords([
      ...updatedRecords,
      { studentId: currentStudent.id, status, comment }
    ]);

    setComment('');
    handleNext();
  }, [attendanceRecords, comment, currentStudentIndex, students]);

  const handleNext = useCallback(() => {
    if (currentStudentIndex < students.length - 1) {
      setCurrentStudentIndex(currentStudentIndex + 1);
    }
  }, [currentStudentIndex, students.length]);

  const handlePrevious = useCallback(() => {
    if (currentStudentIndex > 0) {
      setCurrentStudentIndex(currentStudentIndex - 1);
    }
  }, [currentStudentIndex]);

  const handleSave = useCallback(() => {
    setIsLoading(true);
    // Simulate API save
    setTimeout(() => {
      console.log('Saved records:', attendanceRecords);
      setIsLoading(false);
      setIsSaved(true);
      
      // Reset after showing success
      setTimeout(() => {
        setIsSaved(false);
        setSelectedRoom(null);
      }, 2000);
    }, 1000);
  }, [attendanceRecords]);

  const currentStudent = students[currentStudentIndex];
  const currentRecord = attendanceRecords.find(
    record => record.studentId === currentStudent?.id
  );

  if (!selectedRoom) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-b from-emerald-50 to-white flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-8 w-full max-w-2xl"
        >
          <h1 className="text-3xl font-bold text-emerald-600 mb-6 text-center flex items-center justify-center">
            <FaSchool className="mr-3" /> ระบบเช็คชื่อนักเรียน
          </h1>
          
          <h2 className="text-xl font-semibold text-gray-700 mb-4 text-center">
            กรุณาเลือกห้องเรียน
          </h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-6">
            {rooms.map(room => (
              <motion.button
                key={room}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-emerald-100 hover:bg-emerald-200 text-emerald-700 hover:text-emerald-800 py-3 px-4 rounded-lg font-medium transition-colors flex flex-col items-center"
                onClick={() => setSelectedRoom(room)}
              >
                <FaSchool className="mb-1" />
                <span>{room}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (isSaved) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className="bg-white p-8 rounded-xl shadow-lg text-center"
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 0.5 }}
            className="text-6xl text-emerald-500 mb-4"
          >
            ✓
          </motion.div>
          <h2 className="text-2xl font-bold text-emerald-600 mb-2">
            บันทึกข้อมูลเรียบร้อยแล้ว!
          </h2>
          <p className="text-gray-600">
            เช็คชื่อนักเรียนห้อง {selectedRoom} เสร็จสมบูรณ์แล้วค่ะ
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => setSelectedRoom(null)}
            className="text-emerald-600 hover:text-emerald-700 flex items-center"
          >
            <FaChevronLeft className="mr-1" /> เปลี่ยนห้องเรียน
          </button>
          
          <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium">
            {selectedRoom}
          </div>
        </div>
        
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStudentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-xl shadow-md overflow-hidden"
          >
            <div className="p-6">
              {/* Student Profile */}
              <div className="flex flex-col items-center mb-6">
                <motion.div
                  initial={{ rotate: -10 }}
                  animate={{ rotate: 0 }}
                  transition={{ duration: 0.5 }}
                  className="w-24 h-24 rounded-full border-4 border-emerald-200 flex items-center justify-center overflow-hidden mb-4"
                >
                  {currentStudent?.profileImage ? (
                    <img 
                      src={currentStudent.profileImage} 
                      alt={currentStudent.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FaUser className="text-4xl text-emerald-400" />
                  )}
                </motion.div>
                
                <h2 className="text-xl font-bold text-gray-800 text-center">
                  {currentStudent?.name}
                </h2>
                
                {currentStudent?.number && (
                  <p className="text-gray-500 mt-1">
                    เลขที่ {currentStudent.number}
                  </p>
                )}
              </div>
              
              {/* Status Buttons */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`bg-emerald-500 hover:bg-emerald-600 text-white py-3 px-4 rounded-lg flex items-center justify-center ${currentRecord?.status === 'present' ? 'ring-2 ring-emerald-300' : ''}`}
                  onClick={() => handleStatusChange('present')}
                >
                  <FaCheck className="mr-2" />
                  มาเรียน
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`bg-sky-500 hover:bg-sky-600 text-white py-3 px-4 rounded-lg flex items-center justify-center ${currentRecord?.status === 'leave' ? 'ring-2 ring-sky-300' : ''}`}
                  onClick={() => handleStatusChange('leave')}
                >
                  <FaEnvelopeOpen className="mr-2" />
                  ลา
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`bg-red-500 hover:bg-red-600 text-white py-3 px-4 rounded-lg flex items-center justify-center ${currentRecord?.status === 'absent' ? 'ring-2 ring-red-300' : ''}`}
                  onClick={() => handleStatusChange('absent')}
                >
                  <FaTimes className="mr-2" />
                  ขาด
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`bg-orange-500 hover:bg-orange-600 text-white py-3 px-4 rounded-lg flex items-center justify-center ${currentRecord?.status === 'sick' ? 'ring-2 ring-orange-300' : ''}`}
                  onClick={() => handleStatusChange('sick')}
                >
                  <FaThermometerHalf className="mr-2" />
                  ป่วย
                </motion.button>
              </div>
              
              {/* Comment Box */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  หมายเหตุ (ถ้ามี)
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
                  placeholder="เช่น ลากิจครอบครัว, ป่วยมีใบรับรองแพทย์..."
                  rows={2}
                />
              </div>
              
              {/* Navigation */}
              <div className="flex justify-between">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded-lg ${currentStudentIndex === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={handlePrevious}
                  disabled={currentStudentIndex === 0}
                >
                  <FaChevronLeft className="inline mr-1" /> ย้อนกลับ
                </motion.button>
                
                {currentStudentIndex < students.length - 1 ? (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-4 rounded-lg"
                    onClick={handleNext}
                  >
                    ถัดไป <FaChevronRight className="inline ml-1" />
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-lg flex items-center"
                    onClick={handleSave}
                  >
                    <FaSave className="mr-2" /> บันทึกข้อมูล
                  </motion.button>
                )}
              </div>
            </div>
            
            {/* Progress Indicator */}
            <div className="bg-gray-100 px-4 py-2 text-center text-sm text-gray-600">
              นักเรียนที่ {currentStudentIndex + 1} จาก {students.length}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AttendanceSystem;