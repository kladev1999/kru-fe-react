import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaChild, FaSchool, FaUserGraduate } from "react-icons/fa";
import {
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiDownload,
  FiEdit,
  FiGrid,
  FiList,
  FiPlus,
  FiRefreshCw,
  FiSave,
  FiSearch,
  FiTrash2,
  FiUpload,
  FiUser,
  FiX,
} from "react-icons/fi";
import { Modal } from "../../components/ui/modal";
import { classroomService } from "../../services/classroom";
import {
  ImportErrorItem,
  StudentAPI,
  StudentCreateDTO,
  studentService,
  StudentUpdateDTO,
} from "../../services/studentService";
type Student = {
  id: string;
  fullName: string;
  rollNumber: number;
  classroomId: string;
  position: string;
  gender: string;
  dateOfBirth: string;
  notes: string;
  profilePicture?: string;
};

type Classroom = {
  id: string;
  gradeLevel: string;
  term: string;
  academicYear: string;
};

type ViewMode = "table" | "card";

const positions = [
  "หัวหน้าห้อง",
  "รองหัวหน้า",
  "เหรัญญิก",
  "เลขานุการ",
  "กรรมการ",
  "อื่นๆ",
];
const genders = ["ชาย", "หญิง", "อื่นๆ"];
const getCurrentUserId = () => 1001;

// Mock data for classrooms (would normally come from API or context)
const mockClassrooms: Classroom[] = [
  { id: "1", gradeLevel: "ป.1", term: "ภาคเรียนที่ 1", academicYear: "2566" },
  { id: "2", gradeLevel: "ป.2", term: "ภาคเรียนที่ 1", academicYear: "2566" },
  { id: "3", gradeLevel: "ม.1", term: "ภาคเรียนที่ 2", academicYear: "2566" },
  {
    id: "4",
    gradeLevel: "ม.4 วิทย์-คณิต",
    term: "ภาคเรียนที่ 1",
    academicYear: "2567",
  },
  {
    id: "5",
    gradeLevel: "อนุบาล 1",
    term: "ภาคเรียนที่ 1",
    academicYear: "2567",
  },
];

const StudentCRUD = () => {
  // State for data and UI
  const [students, setStudents] = useState<Student[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>(mockClassrooms);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [serverTotal, setServerTotal] = useState(0);

  const [isTplModalOpen, setTplModalOpen] = useState(false);
  const [tplClassroomId, setTplClassroomId] = useState<string>("");
  const [tplCount, setTplCount] = useState<number>(40);

  const [importErrors, setImportErrors] = useState<ImportErrorItem[] | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [rollNumberFilter, setRollNumberFilter] = useState("");
  const [selectedClassroom, setSelectedClassroom] = useState("");
  const [selectedPosition, setSelectedPosition] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Form states
  const [formData, setFormData] = useState({
    fullName: "",
    rollNumber: "",
    classroomId: "",
    position: "",
    gender: "",
    dateOfBirth: "",
    notes: "",
    profilePicture: "",
  });

  const [formErrors, setFormErrors] = useState<Record<string, boolean>>({});

  const buildClassroomAssigned = (
    classroomId: string,
    classrooms: Classroom[]
  ) => {
    const c = classrooms.find((x) => x.id === classroomId);
    if (!c) return "";
    // ให้ผลลัพธ์แนวเดียวกับตาราง: "ป.1 ปี 2566 ภาค 1"
    const termNo = c.term.includes("ที่")
      ? c.term.split("ที่")[1].trim()
      : c.term;
    return `${c.gradeLevel} ปี ${c.academicYear} ภาค ${termNo}`;
  };

  const openTemplateModal = async () => {
    try {
      const list = await classroomService.getAllClassrooms();
      setClassrooms(list.map(mapClassroomResponse));
      setTplClassroomId("");
      setTplCount(40);
      setTplModalOpen(true);
    } catch (e) {
      console.error(e);
      alert("โหลดรายการห้องเรียนไม่สำเร็จ");
    }
  };

  const handleDownloadTemplate = async () => {
    if (!tplClassroomId) {
      alert("กรุณาเลือกห้องเรียน");
      return;
    }
    try {
      const blob = await studentService.downloadTemplate(
        tplClassroomId,
        tplCount
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `StudentTemplate_${tplClassroomId}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setTplModalOpen(false);
    } catch (e) {
      console.error(e);
      alert("ดาวน์โหลดเทมเพลตไม่สำเร็จ");
    }
  };

  const openImportPicker = () => {
    setImportErrors(null);
    fileInputRef.current?.click();
  };

  const onImportFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".xlsx")) {
      alert("กรุณาเลือกไฟล์ .xlsx เท่านั้น");
      e.target.value = "";
      return;
    }
    try {
      const result = await studentService.importExcel(f);
      if (result.failed > 0) {
        setImportErrors(result.errors);
      } else {
        alert(`นำเข้าสำเร็จ ${result.success} รายการ`);
        fetchStudents();
      }
    } catch (err: any) {
      // กรณี backend ส่ง 400 พร้อม errors
      const errors = err?.response?.data?.errors as
        | ImportErrorItem[]
        | undefined;
      if (errors && errors.length) {
        setImportErrors(errors);
      } else {
        console.error(err);
        alert(err?.response?.data?.message ?? "นำเข้าไม่สำเร็จ");
      }
    } finally {
      e.target.value = "";
    }
  };

  const toCreateDTO = (
    form: typeof formData,
    classrooms: Classroom[]
  ): StudentCreateDTO => ({
    fullName: form.fullName.trim(),
    numberInClass: Number(form.rollNumber),
    classroomAssigned: buildClassroomAssigned(form.classroomId, classrooms),
    role: form.position,
    gender: form.gender,
    birthDate: form.dateOfBirth, // input type="date" เป็น yyyy-MM-dd อยู่แล้ว
    note: form.notes || null,
    avatarUrl: form.profilePicture || null,
    createBy: getCurrentUserId(),
  });

  const toUpdateDTO = (form: typeof formData): StudentUpdateDTO => ({
    fullName: form.fullName.trim(),
    numberInClass: Number(form.rollNumber),
    classroomAssigned: buildClassroomAssigned(form.classroomId, classrooms),
    role: form.position,
    gender: form.gender,
    birthDate: form.dateOfBirth,
    note: form.notes || null,
    avatarUrl: form.profilePicture || null,
    updateBy: getCurrentUserId(),
    isActive: 1,
  });

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await studentService.getPage({
        q: searchTerm || undefined,
        numberInClass: rollNumberFilter ? Number(rollNumberFilter) : undefined,
        classroom: selectedClassroom
          ? buildClassroomAssigned(selectedClassroom, classrooms)
          : undefined,
        role: selectedPosition || undefined,
        page: currentPage - 1,
        size: itemsPerPage,
      });
      // map Response -> state ของหน้า
      const mapped: Student[] = res.content.map((s: StudentAPI) => {
        // พยายามหาห้องจากข้อความ (best effort)
        const found = classrooms.find(
          (c) =>
            s.classroomAssigned.includes(c.gradeLevel) &&
            s.classroomAssigned.includes(c.academicYear)
        );
        return {
          id: String(s.id),
          fullName: s.fullName,
          rollNumber: s.numberInClass,
          classroomId: found?.id ?? "",
          position: s.role,
          gender: s.gender,
          dateOfBirth: s.birthDate,
          notes: s.note ?? "",
          profilePicture: s.avatarUrl ?? undefined,
        };
      });

      setStudents(mapped);
      setServerTotal(res.totalElements);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [
    searchTerm,
    rollNumberFilter,
    selectedClassroom,
    selectedPosition,
    currentPage,
    itemsPerPage,
    classrooms,
  ]);

  const didFetch = useRef(false);

  useEffect(() => {
    if (didFetch.current) return; // กันรอบที่สองตอน dev
    didFetch.current = true;
    fetchStudents();
  }, []);

  // Filter students based on search and filter criteria
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch = student.fullName
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesRollNumber = rollNumberFilter
        ? student.rollNumber.toString().includes(rollNumberFilter)
        : true;
      const matchesClassroom = selectedClassroom
        ? student.classroomId === selectedClassroom
        : true;
      const matchesPosition = selectedPosition
        ? student.position === selectedPosition
        : true;

      return (
        matchesSearch &&
        matchesRollNumber &&
        matchesClassroom &&
        matchesPosition
      );
    });
  }, [
    students,
    searchTerm,
    rollNumberFilter,
    selectedClassroom,
    selectedPosition,
  ]);

  // Pagination logic
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const paginatedStudents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredStudents.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredStudents, currentPage, itemsPerPage]);

  // Handle page change
  const handlePageChange = useCallback(
    (page: number) => {
      setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    },
    [totalPages]
  );

  // Reset filters
  const resetFilters = useCallback(() => {
    setSearchTerm("");
    setRollNumberFilter("");
    setSelectedClassroom("");
    setSelectedPosition("");
    setCurrentPage(1);
  }, []);

  // Open modal for creating new student
  // ในไฟล์หน้าจอ

  const mapClassroomResponse = (b: any): Classroom => ({
    id: String(b.id),
    gradeLevel: b.classCode,
    term: b.classType,
    academicYear: b.academicYear,
  });
  const openCreateModal = async () => {
    try {
      const list = await classroomService.getAllClassrooms();
      setClassrooms(list.map(mapClassroomResponse)); // เติมตัวเลือกห้องเรียนให้ dropdown
    } catch (e) {
      console.error("getAllClassrooms error", e);
    }

    setFormData({
      fullName: "",
      rollNumber: "",
      classroomId: "",
      position: "",
      gender: "",
      dateOfBirth: "",
      notes: "",
      profilePicture: "",
    });
    setFormErrors({});
    setIsEditing(false);
    setIsModalOpen(true);
  };

  // Open modal for editing student
  const openEditModal = (student: Student) => {
    setFormData({
      fullName: student.fullName,
      rollNumber: student.rollNumber.toString(),
      classroomId: student.classroomId,
      position: student.position,
      gender: student.gender,
      dateOfBirth: student.dateOfBirth,
      notes: student.notes,
      profilePicture: student.profilePicture || "",
    });
    setFormErrors({});
    setCurrentStudent(student);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  // Open delete confirmation modal
  const openDeleteModal = (student: Student) => {
    setCurrentStudent(student);
    setIsDeleteModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    setIsModalOpen(false);
    setIsDeleteModalOpen(false);
    setCurrentStudent(null);
  };

  // Handle form input changes
  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Validate on change
    if (name === "rollNumber") {
      const isValid = /^\d*$/.test(value);
      setFormErrors((prev) => ({ ...prev, rollNumber: !isValid }));
    } else if (value.trim()) {
      setFormErrors((prev) => ({ ...prev, [name]: false }));
    }
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          profilePicture: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Get classroom display name
  const getClassroomDisplayName = (classroomId: string) => {
    const classroom = classrooms.find((c) => c.id === classroomId);
    if (!classroom) return "ไม่ระบุห้องเรียน";
    return `${classroom.gradeLevel} ปี ${classroom.academicYear} ภาค ${
      classroom.term.split("ที่")[1]
    }`;
  };

  // Validate form
  const validateForm = () => {
    const errors: Record<string, boolean> = {};
    if (!formData.fullName.trim()) errors.fullName = true;
    if (!formData.rollNumber.trim()) errors.rollNumber = true;
    if (!/^\d+$/.test(formData.rollNumber)) errors.rollNumber = true;
    if (!formData.classroomId) errors.classroomId = true;
    if (!formData.position) errors.position = true;
    if (!formData.gender) errors.gender = true;
    if (!formData.dateOfBirth) errors.dateOfBirth = true;

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (isEditing && currentStudent) {
        // UPDATE
        const dto = toUpdateDTO(formData);
        await studentService.update(Number(currentStudent.id), dto);
      } else {
        // CREATE
        const dto = toCreateDTO(formData, classrooms);
        await studentService.create(dto);
      }
      await fetchStudents(); // refresh รายการ
      closeModal();
    } catch (err: any) {
      console.error(err);
      alert(err?.response?.data?.message ?? "บันทึกไม่สำเร็จ");
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!currentStudent) return;
    try {
      await studentService.remove(Number(currentStudent.id));
      await fetchStudents();
      closeModal();
    } catch (err: any) {
      console.error(err);
      alert(err?.response?.data?.message ?? "ลบไม่สำเร็จ");
    }
  };

  // Get appropriate icon for student
  const getStudentIcon = (gender: string) => {
    if (gender === "หญิง") return <FaChild className="text-pink-500" />;
    if (gender === "ชาย") return <FaUserGraduate className="text-blue-500" />;
    return <FiUser className="text-emerald-500" />;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <h1 className="text-3xl font-bold text-emerald-600 mb-4 md:mb-0">
            จัดการข้อมูลนักเรียน
          </h1>

          {/* View mode toggle */}
          <div className="flex items-center space-x-2 bg-white rounded-lg p-1 shadow-sm">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-2 rounded-md ${
                viewMode === "table"
                  ? "bg-emerald-100 text-emerald-600"
                  : "text-gray-500"
              }`}
              onClick={() => setViewMode("table")}
            >
              <FiList size={20} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-2 rounded-md ${
                viewMode === "card"
                  ? "bg-emerald-100 text-emerald-600"
                  : "text-gray-500"
              }`}
              onClick={() => setViewMode("card")}
            >
              <FiGrid size={20} />
            </motion.button>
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
            {/* Full name search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ชื่อ-นามสกุล
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="ค้นหานักเรียน..."
                  className="pl-10 w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
            </div>

            {/* Roll number search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                เลขที่
              </label>
              <input
                type="text"
                placeholder="ค้นหาเลขที่..."
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm"
                value={rollNumberFilter}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setRollNumberFilter(value);
                  setCurrentPage(1);
                }}
              />
            </div>

            {/* Classroom dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ห้องเรียนที่สังกัด
              </label>
              <select
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm"
                value={selectedClassroom}
                onChange={(e) => {
                  setSelectedClassroom(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">ทั้งหมด</option>
                {classrooms.map((classroom) => (
                  <option key={classroom.id} value={classroom.id}>
                    {getClassroomDisplayName(classroom.id)}
                  </option>
                ))}
              </select>
            </div>

            {/* Position dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ตำแหน่ง
              </label>
              <select
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm"
                value={selectedPosition}
                onChange={(e) => {
                  setSelectedPosition(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">ทั้งหมด</option>
                {positions.map((position) => (
                  <option key={position} value={position}>
                    {position}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Reset button */}
          <div className="flex justify-end mt-4">
            <motion.button
              whileHover={{ rotate: 15 }}
              whileTap={{ scale: 0.95 }}
              onClick={resetFilters}
              className="flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
            >
              <FiRefreshCw className="mr-2" />
              รีเซ็ต
            </motion.button>
          </div>
        </motion.div>

        {/* Add new student button */}
        {/* <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mb-6"
        >
          <button
            onClick={openCreateModal}
            className="flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
          >
            <FiPlus className="mr-2" />
            เพิ่มนักเรียนใหม่
          </button>
        </motion.div> */}

        {/* Action bar */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={openCreateModal}
            className="flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-md shadow-sm"
          >
            <FiPlus className="mr-2" />
            เพิ่มนักเรียนใหม่
          </button>

          <button
            onClick={openTemplateModal}
            className="flex items-center px-4 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-md shadow-sm"
          >
            <FiDownload className="mr-2" />
            ดาวน์โหลดเทมเพลต
          </button>

          <button
            onClick={openImportPicker}
            className="flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-md shadow-sm"
          >
            <FiUpload className="mr-2" />
            Import Excel
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={onImportFileSelected}
          />
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        )}

        {/* Empty state */}
        {!loading && filteredStudents.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <div className="mx-auto h-24 w-24 text-gray-400 mb-4">
              <FaChild size="100%" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              ไม่พบนักเรียน
            </h3>
            <p className="text-gray-500 mb-4">
              ไม่มีนักเรียนที่ตรงกับเงื่อนไขการค้นหาของคุณ
            </p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
            >
              ล้างตัวกรอง
            </button>
          </div>
        )}

        {/* Table view */}
        {!loading && filteredStudents.length > 0 && viewMode === "table" && (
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
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        ชื่อ-นามสกุล
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        เลขที่
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        ห้องเรียนที่สังกัด
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        ตำแหน่ง
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        เพศ
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        การดำเนินการ
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paginatedStudents.map((student) => (
                      <motion.tr
                        key={student.id}
                        whileHover={{
                          backgroundColor: "rgba(5, 150, 105, 0.05)",
                        }}
                        className="hover:bg-emerald-50/50"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {student.profilePicture ? (
                              <img
                                className="h-10 w-10 rounded-full mr-3 object-cover"
                                src={student.profilePicture}
                                alt={student.fullName}
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-full mr-3 bg-emerald-100 flex items-center justify-center">
                                {getStudentIcon(student.gender)}
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {student.fullName}
                              </div>
                              {student.notes && (
                                <div className="text-xs text-gray-500 truncate max-w-xs">
                                  {student.notes}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {student.rollNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {getClassroomDisplayName(student.classroomId)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {student.position}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {student.gender}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => openEditModal(student)}
                              className="text-emerald-600 hover:text-emerald-900 p-1 rounded-full hover:bg-emerald-100"
                            >
                              <FiEdit />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => openDeleteModal(student)}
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
        {!loading && filteredStudents.length > 0 && viewMode === "card" && (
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
                {paginatedStudents.map((student) => (
                  <motion.div
                    key={student.id}
                    whileHover={{ y: -5 }}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-shadow relative"
                  >
                    {/* Profile picture or icon */}
                    <div className="absolute top-4 right-4">
                      {getStudentIcon(student.gender)}
                    </div>

                    <div className="p-6">
                      <div className="flex items-center">
                        {student.profilePicture ? (
                          <img
                            className="h-16 w-16 rounded-full mr-4 object-cover border-2 border-emerald-100"
                            src={student.profilePicture}
                            alt={student.fullName}
                          />
                        ) : (
                          <div className="h-16 w-16 rounded-full mr-4 bg-emerald-100 border-2 border-emerald-200 flex items-center justify-center">
                            <FiUser className="text-emerald-600 text-xl" />
                          </div>
                        )}
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">
                            {student.fullName}
                          </h3>
                          <p className="text-sm text-gray-500">
                            เลขที่ {student.rollNumber}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2">
                        <div className="flex items-center text-sm text-gray-600">
                          <FaSchool className="mr-2 text-emerald-500" />
                          <span>
                            {getClassroomDisplayName(student.classroomId)}
                          </span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <FiAward className="mr-2 text-emerald-500" />
                          <span>{student.position}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <FiCalendar className="mr-2 text-emerald-500" />
                          <span>
                            วันเกิด:{" "}
                            {new Date(student.dateOfBirth).toLocaleDateString(
                              "th-TH"
                            )}
                          </span>
                        </div>
                      </div>

                      {student.notes && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                          <p className="text-xs text-gray-600">
                            {student.notes}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-3">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => openEditModal(student)}
                        className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center"
                      >
                        <FiEdit className="mr-1" /> แก้ไข
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => openDeleteModal(student)}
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
        {!loading && filteredStudents.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 bg-white rounded-xl shadow-sm">
            <div className="text-sm text-gray-700 mb-4 sm:mb-0">
              แสดง{" "}
              <span className="font-medium">
                {(currentPage - 1) * itemsPerPage + 1}
              </span>{" "}
              ถึง{" "}
              <span className="font-medium">
                {Math.min(currentPage * itemsPerPage, filteredStudents.length)}
              </span>{" "}
              จาก <span className="font-medium">{filteredStudents.length}</span>{" "}
              ผลลัพธ์
            </div>
            <div className="flex items-center space-x-2">
              <motion.button
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-3 py-1 rounded-md ${
                  currentPage === 1
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <FiChevronLeft size={18} />
              </motion.button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <motion.button
                    key={page}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 rounded-md ${
                      currentPage === page
                        ? "bg-emerald-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {page}
                  </motion.button>
                )
              )}

              <motion.button
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-3 py-1 rounded-md ${
                  currentPage === totalPages
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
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
                {isEditing ? "แก้ไขข้อมูลนักเรียน" : "เพิ่มนักเรียนใหม่"}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-500"
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                {/* Profile picture upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    รูปโปรไฟล์
                  </label>
                  <div className="flex items-center">
                    <div className="relative">
                      {formData.profilePicture ? (
                        <img
                          src={formData.profilePicture}
                          alt="Profile"
                          className="h-16 w-16 rounded-full object-cover border-2 border-emerald-200"
                        />
                      ) : (
                        <div className="h-16 w-16 rounded-full bg-emerald-100 border-2 border-emerald-200 flex items-center justify-center">
                          <FiUser className="text-emerald-600 text-xl" />
                        </div>
                      )}
                      <label
                        htmlFor="profile-upload"
                        className="absolute -bottom-1 -right-1 bg-white p-1 rounded-full shadow-sm border border-gray-200 cursor-pointer"
                      >
                        <FiUpload className="text-emerald-600 text-xs" />
                        <input
                          id="profile-upload"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileUpload}
                        />
                      </label>
                    </div>
                    {formData.profilePicture && (
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            profilePicture: "",
                          }))
                        }
                        className="ml-2 text-sm text-red-600 hover:text-red-700"
                      >
                        ลบรูป
                      </button>
                    )}
                  </div>
                </div>

                {/* Full name input */}
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    ชื่อ-นามสกุล <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      placeholder="กรอกชื่อ-นามสกุลนักเรียน"
                      className={`w-full rounded-md border ${
                        formErrors.fullName
                          ? "border-red-500"
                          : "border-gray-300"
                      } shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2`}
                      value={formData.fullName}
                      onChange={handleInputChange}
                    />
                    {formData.fullName && !formErrors.fullName && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute right-3 top-2 text-emerald-500"
                      >
                        <FiCheckCircle />
                      </motion.div>
                    )}
                  </div>
                  {formErrors.fullName && (
                    <p className="mt-1 text-xs text-red-500">
                      กรุณากรอกชื่อ-นามสกุล
                    </p>
                  )}
                </div>

                {/* Roll number input */}
                <div>
                  <label
                    htmlFor="rollNumber"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    เลขที่ <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="rollNumber"
                      name="rollNumber"
                      placeholder="กรอกเลขที่"
                      className={`w-full rounded-md border ${
                        formErrors.rollNumber
                          ? "border-red-500"
                          : "border-gray-300"
                      } shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2`}
                      value={formData.rollNumber}
                      onChange={handleInputChange}
                    />
                    {formData.rollNumber && !formErrors.rollNumber && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute right-3 top-2 text-emerald-500"
                      >
                        <FiCheckCircle />
                      </motion.div>
                    )}
                  </div>
                  {formErrors.rollNumber && (
                    <p className="mt-1 text-xs text-red-500">
                      กรุณากรอกเลขที่ (ตัวเลขเท่านั้น)
                    </p>
                  )}
                </div>

                {/* Classroom dropdown */}
                <div>
                  <label
                    htmlFor="classroomId"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    ห้องเรียนที่สังกัด <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="classroomId"
                      name="classroomId"
                      className={`w-full rounded-md border ${
                        formErrors.classroomId
                          ? "border-red-500"
                          : "border-gray-300"
                      } shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2`}
                      value={formData.classroomId}
                      onChange={handleInputChange}
                    >
                      <option value="">เลือกห้องเรียน</option>
                      {classrooms.map((classroom) => (
                        <option key={classroom.id} value={classroom.id}>
                          {getClassroomDisplayName(classroom.id)}
                        </option>
                      ))}
                    </select>
                    {formData.classroomId && !formErrors.classroomId && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute right-3 top-2 text-emerald-500"
                      >
                        <FiCheckCircle />
                      </motion.div>
                    )}
                  </div>
                  {formErrors.classroomId && (
                    <p className="mt-1 text-xs text-red-500">
                      กรุณาเลือกห้องเรียน
                    </p>
                  )}
                </div>

                {/* Position dropdown */}
                <div>
                  <label
                    htmlFor="position"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    ตำแหน่ง <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="position"
                      name="position"
                      className={`w-full rounded-md border ${
                        formErrors.position
                          ? "border-red-500"
                          : "border-gray-300"
                      } shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2`}
                      value={formData.position}
                      onChange={handleInputChange}
                    >
                      <option value="">เลือกตำแหน่ง</option>
                      {positions.map((position) => (
                        <option key={position} value={position}>
                          {position}
                        </option>
                      ))}
                    </select>
                    {formData.position && !formErrors.position && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute right-3 top-2 text-emerald-500"
                      >
                        <FiCheckCircle />
                      </motion.div>
                    )}
                  </div>
                  {formErrors.position && (
                    <p className="mt-1 text-xs text-red-500">
                      กรุณาเลือกตำแหน่ง
                    </p>
                  )}
                </div>

                {/* Gender dropdown */}
                <div>
                  <label
                    htmlFor="gender"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    เพศ <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="gender"
                      name="gender"
                      className={`w-full rounded-md border ${
                        formErrors.gender ? "border-red-500" : "border-gray-300"
                      } shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2`}
                      value={formData.gender}
                      onChange={handleInputChange}
                    >
                      <option value="">เลือกเพศ</option>
                      {genders.map((gender) => (
                        <option key={gender} value={gender}>
                          {gender}
                        </option>
                      ))}
                    </select>
                    {formData.gender && !formErrors.gender && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute right-3 top-2 text-emerald-500"
                      >
                        <FiCheckCircle />
                      </motion.div>
                    )}
                  </div>
                  {formErrors.gender && (
                    <p className="mt-1 text-xs text-red-500">กรุณาเลือกเพศ</p>
                  )}
                </div>

                {/* Date of birth */}
                <div>
                  <label
                    htmlFor="dateOfBirth"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    วันเกิด <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      id="dateOfBirth"
                      name="dateOfBirth"
                      className={`w-full rounded-md border ${
                        formErrors.dateOfBirth
                          ? "border-red-500"
                          : "border-gray-300"
                      } shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2`}
                      value={formData.dateOfBirth}
                      onChange={handleInputChange}
                    />
                    {formData.dateOfBirth && !formErrors.dateOfBirth && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute right-3 top-2 text-emerald-500"
                      >
                        <FiCheckCircle />
                      </motion.div>
                    )}
                  </div>
                  {formErrors.dateOfBirth && (
                    <p className="mt-1 text-xs text-red-500">
                      กรุณาเลือกวันเกิด
                    </p>
                  )}
                </div>

                {/* Notes textarea */}
                <div>
                  <label
                    htmlFor="notes"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    หมายเหตุ
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    rows={3}
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2"
                    value={formData.notes}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                >
                  ยกเลิก
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 flex items-center"
                >
                  <FiSave className="mr-2" />
                  {isEditing ? "บันทึกการแก้ไข" : "บันทึก"}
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
                ยืนยันการลบนักเรียน
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                คุณแน่ใจหรือไม่ที่จะลบนักเรียน {currentStudent?.fullName}{" "}
                ออกจากระบบ? การกระทำนี้ไม่สามารถย้อนกลับได้
              </p>
              <div className="flex justify-center space-x-4">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                >
                  ยกเลิก
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  ยืนยันการลบ
                </motion.button>
              </div>
            </div>
          </motion.div>
        </Modal>

        <Modal isOpen={isTplModalOpen} onClose={() => setTplModalOpen(false)}>
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-auto p-6">
            <h3 className="text-lg font-bold text-emerald-600 mb-4">
              ดาวน์โหลดเทมเพลต
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  เลือกห้องเรียน
                </label>
                <select
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm"
                  value={tplClassroomId}
                  onChange={(e) => setTplClassroomId(e.target.value)}
                >
                  <option value="">-- เลือกห้องเรียน --</option>
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>
                      {getClassroomDisplayName(c.id)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  จำนวนแถว (คน) ที่ต้องการในเทมเพลต
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={tplCount}
                  onChange={(e) =>
                    setTplCount(
                      Math.max(1, Math.min(200, Number(e.target.value || 1)))
                    )
                  }
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 text-sm p-2"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setTplModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleDownloadTemplate}
                className="px-4 py-2 bg-emerald-600 text-white rounded-md text-sm"
              >
                ดาวน์โหลด
              </button>
            </div>
          </div>
        </Modal>

        <Modal isOpen={!!importErrors} onClose={() => setImportErrors(null)}>
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-auto p-6">
            <h3 className="text-lg font-bold text-red-600 mb-4">
              พบข้อผิดพลาดในการนำเข้า
            </h3>
            <div className="max-h-96 overflow-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left border-b">
                    <th className="py-2 pr-4">แถว</th>
                    <th className="py-2 pr-4">คอลัมน์</th>
                    <th className="py-2">รายละเอียด</th>
                  </tr>
                </thead>
                <tbody>
                  {importErrors?.map((e, idx) => (
                    <tr key={idx} className="border-b">
                      <td className="py-1 pr-4">{e.row}</td>
                      <td className="py-1 pr-4">{e.column}</td>
                      <td className="py-1">{e.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 text-right">
              <button
                onClick={() => setImportErrors(null)}
                className="px-4 py-2 bg-gray-800 text-white rounded-md text-sm"
              >
                ปิด
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default StudentCRUD;
