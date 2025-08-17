// ClassroomCRUD.tsx - Updated component with API integration
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { FaBookOpen, FaGraduationCap, FaSchool } from 'react-icons/fa';
import { FiChevronLeft, FiChevronRight, FiEdit, FiGrid, FiList, FiPlus, FiRefreshCw, FiSave, FiSearch, FiTrash2, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { Modal } from '../../components/ui/modal';
import { ClassroomFilters, classroomService, handleApiError, mapClassroomData, mapClassroomResponse } from '../../services/classroom';

type Classroom = {
  id: string;
  gradeLevel: string;
  term: string;
  academicYear: string;
};

type ViewMode = 'table' | 'card';

const terms = ['ภาคเรียนที่ 1', 'ภาคเรียนที่ 2', 'ภาคเรียนพิเศษ'];
const academicYears = ['2566', '2567', '2568', '2569', '2570'];

const Classroom = () => {
  // State for data and UI
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentClassroom, setCurrentClassroom] = useState<Classroom | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(0); // Backend uses 0-based indexing
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const itemsPerPage = 6;

  // Form states
  const [formData, setFormData] = useState({
    gradeLevel: '',
    term: '',
    academicYear: ''
  });

  // Fetch classrooms from API
  const fetchClassrooms = useCallback(async () => {
    setLoading(true);
    try {
      const filters: ClassroomFilters = {
        keyword: searchTerm,
        classType: selectedTerm,
        academicYear: selectedYear,
        page: currentPage,
        size: itemsPerPage,
        sort: 'classCode,asc'
      };

      const response = await classroomService.getClassrooms(filters);
      
      // Map backend data to frontend format
      const mappedClassrooms = response.content.map(mapClassroomResponse);
      setClassrooms(mappedClassrooms);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedTerm, selectedYear, currentPage]);

  // Fetch data on component mount and when filters change
  useEffect(() => {
    fetchClassrooms();
  }, [fetchClassrooms]);

  // Handle page change
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(Math.max(0, Math.min(page - 1, totalPages - 1)));
  }, [totalPages]);

  // Reset filters
  const resetFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedTerm('');
    setSelectedYear('');
    setCurrentPage(0);
  }, []);

  // Open modal for creating new classroom
  const openCreateModal = () => {
    setFormData({ gradeLevel: '', term: '', academicYear: '' });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  // Open modal for editing classroom
  const openEditModal = (classroom: Classroom) => {
    setFormData({
      gradeLevel: classroom.gradeLevel,
      term: classroom.term,
      academicYear: classroom.academicYear
    });
    setCurrentClassroom(classroom);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (classroom: Classroom) => {
    setCurrentClassroom(classroom);
    setIsDeleteModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    setIsModalOpen(false);
    setIsDeleteModalOpen(false);
    setCurrentClassroom(null);
    setIsSubmitting(false);
  };

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const mappedData = mapClassroomData(formData);
      
      if (isEditing && currentClassroom) {
        // Update existing classroom
        await classroomService.updateClassroom(currentClassroom.id, mappedData);
        toast.success('แก้ไขห้องเรียนสำเร็จ');
      } else {
        
        // Add new classroom
        await classroomService.createClassroom(mappedData);
        toast.success('เพิ่มห้องเรียนใหม่สำเร็จ');
      }
      
      // Refresh the list
      await fetchClassrooms();
      closeModal();
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!currentClassroom) return;
    
    setIsSubmitting(true);
    try {
      await classroomService.deleteClassroom(currentClassroom.id);
      toast.success('ลบห้องเรียนสำเร็จ');
      
      // Refresh the list
      await fetchClassrooms();
      closeModal();
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle export to Excel
  const handleExportToExcel = async () => {
    try {
      const blob = await classroomService.exportToExcel({
        keyword: searchTerm,
        classType: selectedTerm,
        academicYear: selectedYear
      });
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `classrooms_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('ส่งออกข้อมูลสำเร็จ');
    } catch (error) {
      toast.error(handleApiError(error));
    }
  };

  // Get appropriate icon for grade level
  const getGradeIcon = (gradeLevel: string) => {
    if (gradeLevel.includes('อนุบาล')) return <FaSchool className="text-emerald-500" />;
    if (gradeLevel.includes('ป.')) return <FaBookOpen className="text-emerald-500" />;
    return <FaGraduationCap className="text-emerald-500" />;
  };

  // Use displayed classrooms directly from state (already filtered and paginated by backend)
  const displayedClassrooms = classrooms;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <h1 className="text-3xl font-bold text-emerald-600 mb-4 md:mb-0">
            จัดการข้อมูลห้องเรียน
          </h1>
          
          <div className="flex items-center space-x-2">
            {/* Export button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleExportToExcel}
              className="p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              title="ส่งออก Excel"
            >
              <FiSave size={20} />
            </motion.button>
            
            {/* View mode toggle */}
            <div className="flex items-center space-x-2 bg-white rounded-lg p-1 shadow-sm">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`p-2 rounded-md ${viewMode === 'table' ? 'bg-emerald-100 text-emerald-600' : 'text-gray-500'}`}
                onClick={() => setViewMode('table')}
              >
                <FiList size={20} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`p-2 rounded-md ${viewMode === 'card' ? 'bg-emerald-100 text-emerald-600' : 'text-gray-500'}`}
                onClick={() => setViewMode('card')}
              >
                <FiGrid size={20} />
              </motion.button>
            </div>
          </div>
        </div>
        
        {/* Search and filter section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-sm p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Grade level search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ระดับชั้น</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="ค้นหาระดับชั้น..."
                  className="pl-10 w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(0);
                  }}
                />
              </div>
            </div>
            
            {/* Term dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ภาคเรียน</label>
              <select
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm"
                value={selectedTerm}
                onChange={(e) => {
                  setSelectedTerm(e.target.value);
                  setCurrentPage(0);
                }}
              >
                <option value="">ทั้งหมด</option>
                {terms.map(term => (
                  <option key={term} value={term}>{term}</option>
                ))}
              </select>
            </div>
            
            {/* Academic year dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ปีการศึกษา</label>
              <select
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm"
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(e.target.value);
                  setCurrentPage(0);
                }}
              >
                <option value="">ทั้งหมด</option>
                {academicYears.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            
            {/* Reset button */}
            <div className="flex items-end">
              <motion.button
                whileHover={{ rotate: 15 }}
                whileTap={{ scale: 0.95 }}
                onClick={resetFilters}
                className="flex items-center justify-center w-full md:w-auto px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
              >
                <FiRefreshCw className="mr-2" />
                รีเซ็ต
              </motion.button>
            </div>
          </div>
        </motion.div>
        
        {/* Add new classroom button */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mb-6"
        >
          <button
            onClick={openCreateModal}
            className="flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
          >
            <FiPlus className="mr-2" />
            เพิ่มห้องเรียนใหม่
          </button>
        </motion.div>
        
        {/* Loading state */}
        {loading && (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        )}
        
        {/* Empty state */}
        {!loading && displayedClassrooms.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <div className="mx-auto h-24 w-24 text-gray-400 mb-4">
              <FaGraduationCap size="100%" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">ไม่พบห้องเรียน</h3>
            <p className="text-gray-500 mb-4">ไม่มีห้องเรียนที่ตรงกับเงื่อนไขการค้นหาของคุณ</p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
            >
              ล้างตัวกรอง
            </button>
          </div>
        )}
        
        {/* Table view */}
        {!loading && displayedClassrooms.length > 0 && viewMode === 'table' && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`table-${currentPage}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="bg-white shadow-sm rounded-xl overflow-hidden mb-8"
            >
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ระดับชั้น
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ภาคเรียน
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ปีการศึกษา
                      </th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        การดำเนินการ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {displayedClassrooms.map((classroom) => (
                      <motion.tr
                        key={classroom.id}
                        whileHover={{ backgroundColor: 'rgba(5, 150, 105, 0.05)' }}
                        className="hover:bg-emerald-50/50"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {classroom.gradeLevel}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {classroom.term}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {classroom.academicYear}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => openEditModal(classroom)}
                              className="text-emerald-600 hover:text-emerald-900 p-1 rounded-full hover:bg-emerald-100"
                            >
                              <FiEdit />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => openDeleteModal(classroom)}
                              className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-100"
                            >
                              <FiTrash2 />
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
        
        {/* Card view */}
        {!loading && displayedClassrooms.length > 0 && viewMode === 'card' && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`card-${currentPage}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mb-8"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedClassrooms.map((classroom) => (
                  <motion.div
                    key={classroom.id}
                    whileHover={{ y: -5 }}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-shadow"
                  >
                    <div className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="p-3 rounded-full bg-emerald-50 mr-4">
                            {getGradeIcon(classroom.gradeLevel)}
                          </div>
                          <div>
                            <h3 className="text-lg font-medium text-gray-900">{classroom.gradeLevel}</h3>
                            <p className="text-sm text-gray-500">{classroom.term}</p>
                          </div>
                        </div>
                        <div className="text-xs font-medium px-2 py-1 bg-emerald-100 text-emerald-800 rounded-full">
                          {classroom.academicYear}
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-3">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => openEditModal(classroom)}
                        className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center"
                      >
                        <FiEdit className="mr-1" /> แก้ไข
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => openDeleteModal(classroom)}
                        className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center"
                      >
                        <FiTrash2 className="mr-1" /> ลบ
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
        
        {/* Pagination controls */}
        {!loading && totalElements > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 bg-white rounded-xl shadow-sm">
            <div className="text-sm text-gray-700 mb-4 sm:mb-0">
              แสดง <span className="font-medium">{currentPage * itemsPerPage + 1}</span> ถึง{' '}
              <span className="font-medium">
                {Math.min((currentPage + 1) * itemsPerPage, totalElements)}
              </span>{' '}
              จาก <span className="font-medium">{totalElements}</span> ผลลัพธ์
            </div>
            <div className="flex items-center space-x-2">
              <motion.button
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePageChange(currentPage)}
                disabled={currentPage === 0}
                className={`px-3 py-1 rounded-md ${currentPage === 0 ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'}`}
              >
                <FiChevronLeft size={18} />
              </motion.button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <motion.button
                  key={page}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handlePageChange(page)}
                  className={`px-3 py-1 rounded-md ${currentPage === page - 1 ? 'bg-emerald-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
                >
                  {page}
                </motion.button>
              ))}
              
              <motion.button
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePageChange(currentPage + 2)}
                disabled={currentPage === totalPages - 1}
                className={`px-3 py-1 rounded-md ${currentPage === totalPages - 1 ? 'text-gray-400 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-100'}`}
              >
                <FiChevronRight size={18} />
              </motion.button>
            </div>
          </div>
        )}
        
        {/* Create/Edit Modal */}
        <Modal isOpen={isModalOpen} onClose={closeModal}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-xl shadow-xl max-w-md w-full mx-auto p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-emerald-600">
                {isEditing ? 'แก้ไขห้องเรียน' : 'เพิ่มห้องเรียนใหม่'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-500"
                disabled={isSubmitting}
              >
                <FiX size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                {/* Grade level input */}
                <div>
                  <label htmlFor="gradeLevel" className="block text-sm font-medium text-gray-700 mb-1">
                    ระดับชั้น
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="gradeLevel"
                      name="gradeLevel"
                      placeholder="พิมพ์ชื่อชั้นเรียน..."
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2 border"
                      value={formData.gradeLevel}
                      onChange={handleInputChange}
                      required
                      disabled={isSubmitting}
                    />
                    {formData.gradeLevel && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute right-3 top-2 text-emerald-500"
                      >
                        ✓
                      </motion.div>
                    )}
                  </div>
                </div>
                
                {/* Term dropdown */}
                <div>
                  <label htmlFor="term" className="block text-sm font-medium text-gray-700 mb-1">
                    ภาคเรียน
                  </label>
                  <select
                    id="term"
                    name="term"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2 border"
                    value={formData.term}
                    onChange={handleInputChange}
                    required
                    disabled={isSubmitting}
                  >
                    <option value="">เลือกภาคเรียน</option>
                    {terms.map(term => (
                      <option key={term} value={term}>{term}</option>
                    ))}
                  </select>
                </div>
                
                {/* Academic year dropdown */}
                <div>
                  <label htmlFor="academicYear" className="block text-sm font-medium text-gray-700 mb-1">
                    ปีการศึกษา
                  </label>
                  <select
                    id="academicYear"
                    name="academicYear"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2 border"
                    value={formData.academicYear}
                    onChange={handleInputChange}
                    required
                    disabled={isSubmitting}
                  >
                    <option value="">เลือกปีการศึกษา</option>
                    {academicYears.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ยกเลิก
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                      กำลังดำเนินการ...
                    </>
                  ) : (
                    <>
                      <FiSave className="mr-2" />
                      {isEditing ? 'บันทึกการแก้ไข' : 'บันทึก'}
                    </>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </Modal>
        
        {/* Delete confirmation modal */}
        <Modal isOpen={isDeleteModalOpen} onClose={closeModal}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-xl shadow-xl max-w-md w-full mx-auto p-6"
          >
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <FiTrash2 className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                ยืนยันการลบห้องเรียน
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                คุณแน่ใจหรือไม่ที่จะลบห้อง {currentClassroom?.gradeLevel} ปีการศึกษา {currentClassroom?.academicYear} ภาคเรียน {currentClassroom?.term}? การกระทำนี้ไม่สามารถย้อนกลับได้
              </p>
              <div className="flex justify-center space-x-4">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ยกเลิก
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={handleDelete}
                  disabled={isSubmitting}
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2 inline-block"></div>
                      กำลังลบ...
                    </>
                  ) : (
                    'ยืนยันการลบ'
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </Modal>
      </div>
    </div>
  );
};

export default Classroom;