import { useEffect, useState } from "react";
import { FiDownload, FiFilter, FiPlus, FiSearch } from "react-icons/fi";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import DeleteConfirmationModal from "./DeleteConfirmationModal";
import LogFormModal from "./LogFormModal";
import LogList from "./LogList";
import StudentFilterModal from "./StudentFilterModal";

interface Student {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  classroom: string;
}

interface LogEntry {
  id: string;
  studentId: string;
  type: 'behavior' | 'development';
  dateTime: string;
  description: string;
  attachment?: string;
  teacherNotes?: string;
}

const mockStudents: Student[] = [
  { id: "1", studentId: "S001", firstName: "John", lastName: "Doe", classroom: "A1" },
  { id: "2", studentId: "S002", firstName: "Alice", lastName: "Smith", classroom: "A1" },
  { id: "3", studentId: "S003", firstName: "Michael", lastName: "Johnson", classroom: "B2" },
];

const mockLogs: LogEntry[] = [
  {
    id: "1",
    studentId: "1",
    type: "behavior",
    dateTime: "2023-05-15T10:30:00",
    description: "Helped a classmate with math homework",
    teacherNotes: "Showed excellent teamwork skills"
  },
  {
    id: "2",
    studentId: "1",
    type: "development",
    dateTime: "2023-05-18T14:15:00",
    description: "Demonstrated advanced problem-solving in science class",
    attachment: "/images/sample-science-work.jpg"
  },
  {
    id: "3",
    studentId: "2",
    type: "behavior",
    dateTime: "2023-05-20T09:45:00",
    description: "Disrupted class during lesson",
    teacherNotes: "Needs to work on self-control"
  },
  {
    id: "4",
    studentId: "3",
    type: "development",
    dateTime: "2023-05-22T11:20:00",
    description: "Excellent presentation on history project",
    attachment: "/images/history-presentation.jpg"
  },
];

export default function BehaviorDevelopmentLog() {
  const [logs, setLogs] = useState<LogEntry[]>(mockLogs);
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>(mockLogs);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedType, setSelectedType] = useState<'all' | 'behavior' | 'development'>('all');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const logsPerPage = 5;

  useEffect(() => {
    let result = logs;
    
    // Filter by student
    if (selectedStudent) {
      result = result.filter(log => log.studentId === selectedStudent.id);
    }
    
    // Filter by type
    if (selectedType !== 'all') {
      result = result.filter(log => log.type === selectedType);
    }
    
    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(log => 
        log.description.toLowerCase().includes(term) ||
        (log.teacherNotes && log.teacherNotes.toLowerCase().includes(term))
      );
    }
    
    setFilteredLogs(result);
    setCurrentPage(1);
  }, [logs, selectedStudent, selectedType, searchTerm]);

  const indexOfLastLog = currentPage * logsPerPage;
  const indexOfFirstLog = indexOfLastLog - logsPerPage;
  const currentLogs = filteredLogs.slice(indexOfFirstLog, indexOfLastLog);
  const totalPages = Math.ceil(filteredLogs.length / logsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleAddLog = () => {
    setSelectedLog(null);
    setIsEditing(false);
    setIsFormModalOpen(true);
  };

  const handleEditLog = (log: LogEntry) => {
    setSelectedLog(log);
    setIsEditing(true);
    setIsFormModalOpen(true);
  };

  const handleDeleteLog = (log: LogEntry) => {
    setSelectedLog(log);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (selectedLog) {
      setLogs(logs.filter(log => log.id !== selectedLog.id));
      setIsDeleteModalOpen(false);
      showSuccessMessage();
    }
  };

  const handleSubmit = (logData: Omit<LogEntry, "id">) => {
    if (isEditing && selectedLog) {
      // Update existing log
      setLogs(logs.map(log => 
        log.id === selectedLog.id ? { ...logData, id: selectedLog.id } : log
      ));
    } else {
      // Add new log
      const newLog = {
        ...logData,
        id: (logs.length + 1).toString()
      };
      setLogs([...logs, newLog]);
    }
    setIsFormModalOpen(false);
    showSuccessMessage();
  };

  const showSuccessMessage = () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const exportToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Header row
    const headers = ["Date", "Student", "Type", "Description", "Notes"];
    csvContent += headers.join(",") + "\r\n";
    
    // Data rows
    filteredLogs.forEach(log => {
      const student = mockStudents.find(s => s.id === log.studentId);
      const studentName = student ? `${student.firstName} ${student.lastName}` : "Unknown";
      const row = [
        new Date(log.dateTime).toLocaleDateString(),
        studentName,
        log.type === 'behavior' ? 'Behavior' : 'Development',
        `"${log.description}"`,
        log.teacherNotes ? `"${log.teacherNotes}"` : ""
      ];
      csvContent += row.join(",") + "\r\n";
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `student_logs_${selectedStudent ? selectedStudent.studentId : 'all'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearFilters = () => {
    setSelectedStudent(null);
    setSelectedType('all');
    setSearchTerm("");
  };

  return (
    <>
      <PageMeta
        title="Behavior & Development Log | School Admin"
        description="Track student behavior and developmental progress"
      />
      <PageBreadcrumb pageTitle="Behavior & Development Log" />
      
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        {showSuccess && (
          <div className="mb-4 p-4 bg-green-100 text-green-700 rounded-md animate-fade-in">
            Operation completed successfully!
          </div>
        )}
        
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Behavior & Development Log
          </h3>
          
          <button
            onClick={handleAddLog}
            className="mt-4 md:mt-0 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center space-x-1"
          >
            <FiPlus size={18} />
            <span>Add New Entry</span>
          </button>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search logs..."
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => setIsFilterModalOpen(true)}
              className="flex items-center space-x-1 px-3 py-2 border border-gray-300 rounded-md bg-white hover:bg-gray-50"
            >
              <FiFilter size={16} />
              <span>Filters</span>
            </button>
            
            <button
              onClick={exportToCSV}
              disabled={filteredLogs.length === 0}
              className={`flex items-center space-x-1 px-3 py-2 rounded-md ${filteredLogs.length === 0 ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 text-white'}`}
            >
              <FiDownload size={16} />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
        
        {(selectedStudent || selectedType !== 'all') && (
          <div className="mb-4 flex items-center space-x-2">
            <div className="text-sm text-gray-600">Filters applied:</div>
            {selectedStudent && (
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                Student: {selectedStudent.firstName} {selectedStudent.lastName}
              </span>
            )}
            {selectedType !== 'all' && (
              <span className={`px-2 py-1 rounded-full text-xs ${
                selectedType === 'behavior' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
              }`}>
                Type: {selectedType === 'behavior' ? 'Behavior' : 'Development'}
              </span>
            )}
            <button
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Clear all
            </button>
          </div>
        )}
        
        {filteredLogs.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-500">No logs found matching your criteria</p>
          </div>
        ) : (
          <>
            <LogList 
              logs={currentLogs} 
              students={mockStudents}
              onEdit={handleEditLog}
              onDelete={handleDeleteLog}
            />
            
            <div className="flex justify-between items-center mt-6">
              <div>
                <p className="text-sm text-gray-600">
                  Showing {indexOfFirstLog + 1} to {Math.min(indexOfLastLog, filteredLogs.length)} of {filteredLogs.length} entries
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                  className={`px-3 py-1 rounded-md ${currentPage === 1 ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                >
                  « First
                </button>
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`px-3 py-1 rounded-md ${currentPage === 1 ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                >
                  ◀ Prev
                </button>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-3 py-1 rounded-md ${currentPage === pageNum ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1 rounded-md ${currentPage === totalPages ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                >
                  Next ▶
                </button>
                <button
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1 rounded-md ${currentPage === totalPages ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
                >
                  Last »
                </button>
              </div>
            </div>
          </>
        )}
      </div>
      
      <LogFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSubmit={handleSubmit}
        log={selectedLog}
        isEditing={isEditing}
        students={mockStudents}
      />
      
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        entryType={selectedLog?.type || 'entry'}
      />
      
      <StudentFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        students={mockStudents}
        selectedStudent={selectedStudent}
        selectedType={selectedType}
        onStudentChange={setSelectedStudent}
        onTypeChange={setSelectedType}
      />
    </>
  );
}