// SubjectCRUD.tsx - Master CRUD วิชาเรียน (แปลงจาก Classroom)

import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { FaBookOpen } from 'react-icons/fa';
import {
  FiChevronLeft,
  FiChevronRight,
  FiEdit,
  FiGrid,
  FiList,
  FiPlus,
  FiRefreshCw,
  FiSave,
  FiSearch,
  FiTrash2,
  FiX
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { Modal } from '../../components/ui/modal';

// เปลี่ยนมาใช้ service ของ Subject (ให้คุณสร้างไฟล์ services/subject.ts ตามสัญญาเดิม)
import {
  handleApiError,
  subjectService,
} from '../../services/subject';

// Types
type Subject = {
  id: string;
  subjectCode: string;
  subjectName: string;
};

type ViewMode = 'table' | 'card';

const SubjectCRUD = () => {
  // State for data and UI
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentSubject, setCurrentSubject] = useState<Subject | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(0); // Backend uses 0-based indexing
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const itemsPerPage = 6;

  // Form states
  const [formData, setFormData] = useState({
    subjectCode: '',
    subjectName: ''
  });

  // Fetch subjects from API
  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const response = await subjectService.getSubjects({
        keyword: searchTerm,
        page: currentPage,
        size: itemsPerPage,
        sort: 'subjectCode,asc'
      });

      setSubjects(response.content);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setLoading(false);
    }
  }, [searchTerm, currentPage]);

  // Fetch data on component mount and when filters change
  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  // Handle page change
  const handlePageChange = useCallback(
    (page: number) => {
      setCurrentPage(Math.max(0, Math.min(page - 1, totalPages - 1)));
    },
    [totalPages]
  );

  // Reset filters
  const resetFilters = useCallback(() => {
    setSearchTerm('');
    setCurrentPage(0);
  }, []);

  // Open modal for creating new subject
  const openCreateModal = () => {
    setFormData({ subjectCode: '', subjectName: '' });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  // Open modal for editing subject
  const openEditModal = (subject: Subject) => {
    setFormData({
      subjectCode: subject.subjectCode,
      subjectName: subject.subjectName
    });
    setCurrentSubject(subject);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (subject: Subject) => {
    setCurrentSubject(subject);
    setIsDeleteModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    setIsModalOpen(false);
    setIsDeleteModalOpen(false);
    setCurrentSubject(null);
    setIsSubmitting(false);
  };

  // Handle form input changes
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subjectCode.trim() || !formData.subjectName.trim()) {
      toast.error('กรุณากรอกรหัสวิชาและชื่อวิชา');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing && currentSubject) {
        // Update existing subject
        await subjectService.updateSubject(currentSubject.id, {
          subjectCode: formData.subjectCode.trim(),
          subjectName: formData.subjectName.trim()
        });
        toast.success('แก้ไขวิชาเรียนสำเร็จ');
      } else {
        // Add new subject
        await subjectService.createSubject({
          subjectCode: formData.subjectCode.trim(),
          subjectName: formData.subjectName.trim()
        });
        toast.success('เพิ่มวิชาเรียนใหม่สำเร็จ');
      }

      // Refresh the list
      await fetchSubjects();
      closeModal();
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!currentSubject) return;

    setIsSubmitting(true);
    try {
      await subjectService.deleteSubject(currentSubject.id);
      toast.success('ลบวิชาเรียนสำเร็จ');

      // Refresh the list
      await fetchSubjects();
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
      const blob = await subjectService.exportToExcel({
        keyword: searchTerm
      });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `subjects_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success('ส่งออกข้อมูลสำเร็จ');
    } catch (error) {
      toast.error(handleApiError(error));
    }
  };

  // Icon (คงใช้สมุดเป็นหลัก)
  const getSubjectIcon = () => <FaBookOpen className="text-emerald-500" />;

  // Use displayed subjects directly from state (already filtered and paginated by backend)
  const displayedSubjects = subjects;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <h1 className="text-3xl font-bold text-emerald-600 mb-4 md:mb-0">
            จัดการข้อมูลวิชาเรียน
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

        {/* Search section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-sm p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Keyword search */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">ค้นหาวิชา</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="พิมพ์รหัสวิชา หรือ ชื่อวิชา..."
                  className="pl-10 w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(0);
                  }}
                />
              </div>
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

        {/* Add new subject button */}
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="mb-6">
          <button
            onClick={openCreateModal}
            className="flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
          >
            <FiPlus className="mr-2" />
            เพิ่มวิชาเรียน
          </button>
        </motion.div>

        {/* Loading state */}
        {loading && (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        )}

        {/* Empty state */}
        {!loading && displayedSubjects.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <div className="mx-auto h-24 w-24 text-gray-400 mb-4">
              <FaBookOpen size="100%" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">ไม่พบวิชาเรียน</h3>
            <p className="text-gray-500 mb-4">ไม่มีวิชาเรียนที่ตรงกับเงื่อนไขการค้นหาของคุณ</p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
            >
              ล้างตัวกรอง
            </button>
          </div>
        )}

        {/* Table view */}
        {!loading && displayedSubjects.length > 0 && viewMode === 'table' && (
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        รหัสวิชา
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ชื่อวิชา
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        การดำเนินการ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {displayedSubjects.map((subject) => (
                      <motion.tr
                        key={subject.id}
                        whileHover={{ backgroundColor: 'rgba(5, 150, 105, 0.05)' }}
                        className="hover:bg-emerald-50/50"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {subject.subjectCode}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {subject.subjectName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => openEditModal(subject)}
                              className="text-emerald-600 hover:text-emerald-900 p-1 rounded-full hover:bg-emerald-100"
                            >
                              <FiEdit />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => openDeleteModal(subject)}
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
        {!loading && displayedSubjects.length > 0 && viewMode === 'card' && (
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
                {displayedSubjects.map((subject) => (
                  <motion.div
                    key={subject.id}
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
                            {getSubjectIcon()}
                          </div>
                          <div>
                            <h3 className="text-lg font-medium text-gray-900">{subject.subjectName}</h3>
                            <p className="text-sm text-gray-500">{subject.subjectCode}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-3">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => openEditModal(subject)}
                        className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center"
                      >
                        <FiEdit className="mr-1" /> แก้ไข
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => openDeleteModal(subject)}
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
                {isEditing ? 'แก้ไขวิชาเรียน' : 'เพิ่มวิชาเรียน'}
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
                {/* Subject code */}
                <div>
                  <label htmlFor="subjectCode" className="block text-sm font-medium text-gray-700 mb-1">
                    รหัสวิชา
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="subjectCode"
                      name="subjectCode"
                      placeholder="เช่น MTH101, SCI201"
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2 border"
                      value={formData.subjectCode}
                      onChange={handleInputChange}
                      required
                      disabled={isSubmitting}
                    />
                    {formData.subjectCode && (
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

                {/* Subject name */}
                <div>
                  <label htmlFor="subjectName" className="block text-sm font-medium text-gray-700 mb-1">
                    ชื่อวิชา
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="subjectName"
                      name="subjectName"
                      placeholder="เช่น คณิตศาสตร์ วิทยาศาสตร์ ภาษาไทย"
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2 border"
                      value={formData.subjectName}
                      onChange={handleInputChange}
                      required
                      disabled={isSubmitting}
                    />
                    {formData.subjectName && (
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
                ยืนยันการลบวิชาเรียน
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                คุณแน่ใจหรือไม่ที่จะลบวิชา {currentSubject?.subjectName} ({currentSubject?.subjectCode})? การกระทำนี้ไม่สามารถย้อนกลับได้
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

export default SubjectCRUD;
