import { AlertCircle, Award, BarChart3, Bell, Check, ChevronDown, ChevronLeft, ChevronRight, Download, Eye, EyeOff, Filter, Menu, Plus, Save, Search, Settings, Target, Trash2, TrendingDown, TrendingUp, Upload, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Modal } from '../../components/ui/modal';


// Types
interface Student {
  id: string;
  number: number;
  name: string;
  scores: { [key: string]: number };
}

interface ScoreColumn {
  id: string;
  name: string;
  maxScore: number;
}

interface ClassRoom {
  id: string;
  name: string;
  icon: string;
}

interface Subject {
  id: string;
  name: string;
  icon: string;
}

interface FilterState {
  showBelowCriteria: boolean;
  showAboveCriteria: boolean;
  showHighest: boolean;
  showLowest: boolean;
  searchTerm: string;
}

const Gradebook = () => {
  // State
  const [selectedSubject, setSelectedSubject] = useState<Subject>({ id: 'math', name: 'Mathematics', icon: '📘' });
  const [selectedClass, setSelectedClass] = useState<ClassRoom>({ id: 'grade5-1', name: 'Grade 5/1', icon: '🏫' });
  const [showColumnModal, setShowColumnModal] = useState(false);
  const [showSubjectDropdown, setShowSubjectDropdown] = useState(false);
  const [showClassDropdown, setShowClassDropdown] = useState(false);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [passingCriteria, setPassingCriteria] = useState(50);
  const [showPassingModal, setShowPassingModal] = useState(false);
  const [showScoreDetails, setShowScoreDetails] = useState(true);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  const [filters, setFilters] = useState<FilterState>({
    showBelowCriteria: false,
    showAboveCriteria: false,
    showHighest: false,
    showLowest: false,
    searchTerm: ''
  });
  
  const [scoreColumns, setScoreColumns] = useState<ScoreColumn[]>([
    { id: '1', name: 'Quiz 1', maxScore: 10 },
    { id: '2', name: 'Homework 1', maxScore: 20 },
    { id: '3', name: 'Midterm', maxScore: 30 },
  ]);
  
  const [students, setStudents] = useState<Student[]>([
    { id: '001', number: 1, name: 'Somchai Jaidee', scores: { '1': 8, '2': 18, '3': 25 } },
    { id: '002', number: 2, name: 'Malee Srisuk', scores: { '1': 10, '2': 20, '3': 28 } },
    { id: '003', number: 3, name: 'Nattapong Kaewsai', scores: { '1': 7, '2': 15, '3': 22 } },
    { id: '004', number: 4, name: 'Siriporn Thongdee', scores: { '1': 9, '2': 19, '3': 27 } },
    { id: '005', number: 5, name: 'Wanchai Suksamran', scores: { '1': 6, '2': 14, '3': 20 } },
    { id: '006', number: 6, name: 'Pranee Wongsawan', scores: { '1': 5, '2': 10, '3': 15 } },
    { id: '007', number: 7, name: 'Kittipong Saelee', scores: { '1': 10, '2': 20, '3': 30 } },
    { id: '008', number: 8, name: 'Suda Kaewkong', scores: { '1': 4, '2': 8, '3': 12 } },
    { id: '009', number: 9, name: 'Apinya Srisuwan', scores: { '1': 9, '2': 17, '3': 26 } },
    { id: '010', number: 10, name: 'Thanawat Pongpan', scores: { '1': 8, '2': 16, '3': 24 } },
    { id: '011', number: 11, name: 'Nida Saelim', scores: { '1': 7, '2': 18, '3': 25 } },
    { id: '012', number: 12, name: 'Prasert Tanaka', scores: { '1': 10, '2': 19, '3': 28 } },
    { id: '013', number: 13, name: 'Sirilak Wongnoi', scores: { '1': 6, '2': 13, '3': 21 } },
    { id: '014', number: 14, name: 'Kamol Jirayu', scores: { '1': 8, '2': 17, '3': 23 } },
    { id: '015', number: 15, name: 'Supaporn Meesuk', scores: { '1': 9, '2': 20, '3': 29 } },
  ]);

  const [tempColumns, setTempColumns] = useState<ScoreColumn[]>([]);
  const [notifications, setNotifications] = useState<string[]>([]);

  // Mock data
  const subjects: Subject[] = [
    { id: 'math', name: 'Mathematics', icon: '📘' },
    { id: 'science', name: 'Science', icon: '🔬' },
    { id: 'english', name: 'English', icon: '📚' },
    { id: 'thai', name: 'Thai Language', icon: '📖' },
  ];

  const classrooms: ClassRoom[] = [
    { id: 'grade5-1', name: 'Grade 5/1', icon: '🏫' },
    { id: 'grade5-2', name: 'Grade 5/2', icon: '🎓' },
    { id: 'grade6-1', name: 'Grade 6/1', icon: '🌟' },
    { id: 'grade6-2', name: 'Grade 6/2', icon: '✨' },
  ];

  // Calculations
  const calculateTotal = (scores: { [key: string]: number }) => {
    return Object.values(scores).reduce((sum, score) => sum + score, 0);
  };

  const calculateMaxTotal = () => {
    return scoreColumns.reduce((sum, col) => sum + col.maxScore, 0);
  };

  const calculatePercentage = (total: number, maxTotal: number) => {
    return maxTotal > 0 ? (total / maxTotal) * 100 : 0;
  };

  const calculateGrade = (percentage: number) => {
    if (percentage >= 80) return { grade: 'A', color: 'emerald' };
    if (percentage >= 70) return { grade: 'B', color: 'blue' };
    if (percentage >= 60) return { grade: 'C', color: 'yellow' };
    if (percentage >= 50) return { grade: 'D', color: 'orange' };
    return { grade: 'F', color: 'red' };
  };

  const calculateStats = () => {
    const totals = students.map(s => calculateTotal(s.scores));
    const maxTotal = calculateMaxTotal();
    const percentages = totals.map(t => calculatePercentage(t, maxTotal));
    
    const avg = totals.reduce((sum, t) => sum + t, 0) / totals.length;
    const max = Math.max(...totals);
    const min = Math.min(...totals);
    const maxIndex = totals.indexOf(max);
    const minIndex = totals.indexOf(min);
    
    const passCount = percentages.filter(p => p >= passingCriteria).length;
    const belowCriteriaStudents = students.filter((_, i) => percentages[i] < passingCriteria);
    
    return { 
      avg, 
      max, 
      min, 
      passCount, 
      failCount: students.length - passCount,
      highestStudent: students[maxIndex],
      lowestStudent: students[minIndex],
      belowCriteriaStudents,
      percentages
    };
  };

  // Filter students based on active filters
  const getFilteredStudents = () => {
    const stats = calculateStats();
    const maxTotal = calculateMaxTotal();
    
    return students.filter((student, index) => {
      const total = calculateTotal(student.scores);
      const percentage = calculatePercentage(total, maxTotal);
      
      // Search filter
      if (filters.searchTerm && !student.name.toLowerCase().includes(filters.searchTerm.toLowerCase()) && 
          !student.id.includes(filters.searchTerm)) {
        return false;
      }
      
      // Apply filters
      if (filters.showBelowCriteria && percentage >= passingCriteria) return false;
      if (filters.showAboveCriteria && percentage < passingCriteria) return false;
      if (filters.showHighest && student.id !== stats.highestStudent.id) return false;
      if (filters.showLowest && student.id !== stats.lowestStudent.id) return false;
      
      return true;
    });
  };

  // Pagination calculations
  const filteredStudents = getFilteredStudents();
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedStudents = filteredStudents.slice(startIndex, endIndex);

  // Handlers
  const handleScoreChange = (studentId: string, columnId: string, value: string) => {
    const numValue = parseInt(value) || 0;
    const column = scoreColumns.find(c => c.id === columnId);
    if (column && numValue <= column.maxScore) {
      setStudents(prev => prev.map(s => 
        s.id === studentId 
          ? { ...s, scores: { ...s.scores, [columnId]: numValue } }
          : s
      ));
      
      // Check if student falls below criteria after score change
      const student = students.find(s => s.id === studentId);
      if (student) {
        const newScores = { ...student.scores, [columnId]: numValue };
        const total = calculateTotal(newScores);
        const percentage = calculatePercentage(total, calculateMaxTotal());
        
        if (percentage < passingCriteria) {
          setNotifications(prev => [...prev, `⚠️ ${student.name} is now below passing criteria (${percentage.toFixed(1)}%)`]);
          setTimeout(() => {
            setNotifications(prev => prev.slice(1));
          }, 5000);
        }
      }
    }
  };

  const handleAddColumn = () => {
    const newColumn: ScoreColumn = {
      id: Date.now().toString(),
      name: '',
      maxScore: 10
    };
    setTempColumns([...tempColumns, newColumn]);
  };

  const handleRemoveColumn = (id: string) => {
    setTempColumns(prev => prev.filter(col => col.id !== id));
  };

  const handleUpdateTempColumn = (id: string, field: 'name' | 'maxScore', value: string | number) => {
    setTempColumns(prev => prev.map(col => 
      col.id === id ? { ...col, [field]: value } : col
    ));
  };

  const handleSaveColumns = () => {
    setScoreColumns(tempColumns.filter(col => col.name));
    setShowColumnModal(false);
  };

  const handleExport = () => {
    alert('Exporting data to Excel... 📊');
  };

  const handleImport = () => {
    alert('Import from Excel/CSV... 📁');
  };

  // Effects
  useEffect(() => {
    setTempColumns(scoreColumns);
  }, [showColumnModal]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, itemsPerPage]);

  const stats = calculateStats();
  const maxTotal = calculateMaxTotal();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-blue-50 p-2 sm:p-4">
      {/* <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeInDown {
          from { 
            opacity: 0;
            transform: translateY(-20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.7; }
          100% { opacity: 1; }
        }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        .animate-fadeInDown { animation: fadeInDown 0.5s ease-out; }
        .animate-slideUp { animation: slideUp 0.3s ease-out; }
        .animate-bounce { animation: bounce 0.6s ease-in-out; }
        .animate-pulse { animation: pulse 2s ease-in-out infinite; }
      `}</style> */}

      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map((notif, index) => (
          <div key={index} className="bg-orange-100 border border-orange-200 text-orange-700 px-4 py-3 rounded-xl shadow-lg animate-slideUp flex items-center gap-2">
            <Bell className="w-5 h-5" />
            <span className="text-sm font-medium">{notif}</span>
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="bg-emerald-600 text-white rounded-2xl px-4 sm:px-6 py-3 sm:py-4 shadow-lg animate-fadeInDown mb-4 sm:mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-xl sm:text-2xl animate-bounce">{selectedSubject.icon}</span>
              <h1 className="text-lg sm:text-2xl font-bold truncate">{selectedSubject.name} – {selectedClass.name}</h1>
              <span className="hidden sm:inline text-emerald-100">– Teacher Somchai</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="hidden sm:flex items-center gap-2 bg-emerald-500 px-3 py-1 rounded-lg">
                <Target className="w-4 h-4" />
                <span className="text-sm font-medium">Pass: {passingCriteria}%</span>
              </div>
              <button
                onClick={() => setShowPassingModal(true)}
                className="p-2 hover:bg-emerald-500 rounded-lg transition-colors"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="sm:hidden p-2 hover:bg-emerald-500 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          {/* Mobile Menu */}
          {showMobileMenu && (
            <div className="sm:hidden mt-3 pt-3 border-t border-emerald-500 space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Target className="w-4 h-4" />
                <span>Pass: {passingCriteria}%</span>
              </div>
              <div className="text-sm">Teacher Somchai</div>
            </div>
          )}
        </div>

        {/* Action Buttons - Moved to top */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-3 mb-4">
          <button 
            onClick={() => {}}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl font-medium text-sm sm:text-base hover:bg-emerald-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <Save className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Save</span>
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium text-sm sm:text-base hover:bg-blue-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <Download className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Export</span>
          </button>
          <button 
            onClick={handleImport}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-medium text-sm sm:text-base hover:bg-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <Upload className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Import</span>
          </button>
          <button 
            onClick={() => setShowColumnModal(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-xl font-medium text-sm sm:text-base hover:bg-purple-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Configure Columns</span>
            <span className="sm:hidden">Config</span>
          </button>
          <button 
            onClick={() => {}}
            className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-600 text-white rounded-xl font-medium text-sm sm:text-base hover:bg-gray-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Analytics</span>
          </button>
        </div>

        {/* Context Selectors and Filters */}
        <div className="flex flex-wrap gap-2 sm:gap-4 mb-4 sm:mb-6">
          {/* Subject Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowSubjectDropdown(!showSubjectDropdown)}
              className="flex items-center gap-2 bg-white px-3 sm:px-4 py-2 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-emerald-100 text-sm sm:text-base"
            >
              <span>{selectedSubject.icon}</span>
              <span className="font-medium hidden sm:inline">{selectedSubject.name}</span>
              <span className="font-medium sm:hidden">Subject</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showSubjectDropdown ? 'rotate-180' : ''}`} />
            </button>
            {showSubjectDropdown && (
              <div className="absolute top-full mt-2 bg-white rounded-xl shadow-xl border border-emerald-100 overflow-hidden z-20 animate-slideUp">
                {subjects.map(subject => (
                  <button
                    key={subject.id}
                    onClick={() => {
                      setSelectedSubject(subject);
                      setShowSubjectDropdown(false);
                    }}
                    className="flex items-center gap-2 px-4 py-3 hover:bg-emerald-50 transition-colors w-full text-left text-sm sm:text-base"
                  >
                    <span>{subject.icon}</span>
                    <span>{subject.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Class Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowClassDropdown(!showClassDropdown)}
              className="flex items-center gap-2 bg-white px-3 sm:px-4 py-2 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-blue-100 text-sm sm:text-base"
            >
              <span>{selectedClass.icon}</span>
              <span className="font-medium hidden sm:inline">{selectedClass.name}</span>
              <span className="font-medium sm:hidden">Class</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showClassDropdown ? 'rotate-180' : ''}`} />
            </button>
            {showClassDropdown && (
              <div className="absolute top-full mt-2 bg-white rounded-xl shadow-xl border border-blue-100 overflow-hidden z-20 animate-slideUp">
                {classrooms.map(classroom => (
                  <button
                    key={classroom.id}
                    onClick={() => {
                      setSelectedClass(classroom);
                      setShowClassDropdown(false);
                    }}
                    className="flex items-center gap-2 px-4 py-3 hover:bg-blue-50 transition-colors w-full text-left text-sm sm:text-base"
                  >
                    <span>{classroom.icon}</span>
                    <span>{classroom.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filter Dropdown */}
          <div className="relative order-1 sm:order-none">
            <button
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border text-sm sm:text-base ${
                Object.values(filters).some(v => v === true) ? 'bg-purple-100 border-purple-300' : 'bg-white border-purple-100'
              }`}
            >
              <Filter className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
              <span className="font-medium">Filters</span>
              {Object.values(filters).filter(v => v === true).length > 0 && (
                <span className="bg-purple-600 text-white text-xs px-2 py-0.5 rounded-full">
                  {Object.values(filters).filter(v => v === true).length}
                </span>
              )}
            </button>
            {showFilterDropdown && (
              <div className="absolute top-full mt-2 bg-white rounded-xl shadow-xl border border-purple-100 overflow-hidden z-20 animate-slideUp w-64">
                <div className="p-2">
                  <label className="flex items-center gap-2 px-3 py-2 hover:bg-purple-50 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.showBelowCriteria}
                      onChange={(e) => setFilters(prev => ({ ...prev, showBelowCriteria: e.target.checked, showAboveCriteria: false }))}
                      className="w-4 h-4 text-purple-600 rounded"
                    />
                    <span className="text-sm">Below {passingCriteria}% (Failed)</span>
                    <span className="ml-auto text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                      {stats.failCount}
                    </span>
                  </label>
                  <label className="flex items-center gap-2 px-3 py-2 hover:bg-purple-50 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.showAboveCriteria}
                      onChange={(e) => setFilters(prev => ({ ...prev, showAboveCriteria: e.target.checked, showBelowCriteria: false }))}
                      className="w-4 h-4 text-purple-600 rounded"
                    />
                    <span className="text-sm">Above {passingCriteria}% (Passed)</span>
                    <span className="ml-auto text-xs bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full">
                      {stats.passCount}
                    </span>
                  </label>
                  <label className="flex items-center gap-2 px-3 py-2 hover:bg-purple-50 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.showHighest}
                      onChange={(e) => setFilters(prev => ({ ...prev, showHighest: e.target.checked, showLowest: false }))}
                      className="w-4 h-4 text-purple-600 rounded"
                    />
                    <span className="text-sm">Highest Score</span>
                    <Award className="ml-auto w-4 h-4 text-yellow-500" />
                  </label>
                  <label className="flex items-center gap-2 px-3 py-2 hover:bg-purple-50 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.showLowest}
                      onChange={(e) => setFilters(prev => ({ ...prev, showLowest: e.target.checked, showHighest: false }))}
                      className="w-4 h-4 text-purple-600 rounded"
                    />
                    <span className="text-sm">Lowest Score</span>
                    <AlertCircle className="ml-auto w-4 h-4 text-red-500" />
                  </label>
                </div>
                {Object.values(filters).some(v => v === true) && (
                  <div className="border-t p-2">
                    <button
                      onClick={() => setFilters({
                        showBelowCriteria: false,
                        showAboveCriteria: false,
                        showHighest: false,
                        showLowest: false,
                        searchTerm: filters.searchTerm
                      })}
                      className="w-full text-sm text-purple-600 hover:bg-purple-50 py-2 rounded-lg transition-colors"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Toggle Score Details */}
          <button
            onClick={() => setShowScoreDetails(!showScoreDetails)}
            className="flex items-center gap-2 bg-white px-3 sm:px-4 py-2 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 text-sm sm:text-base order-2 sm:order-none"
          >
            {showScoreDetails ? <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Eye className="w-4 h-4 sm:w-5 sm:h-5" />}
            <span className="font-medium hidden sm:inline">{showScoreDetails ? 'Hide' : 'Show'} Details</span>
            <span className="font-medium sm:hidden">Details</span>
          </button>

          {/* Search Bar */}
          <div className="flex-1 w-full sm:min-w-[200px] sm:max-w-md order-last">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search student..."
                value={filters.searchTerm}
                onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                className="w-full pl-9 sm:pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:border-emerald-400 focus:outline-none transition-colors text-sm sm:text-base"
              />
            </div>
          </div>
        </div>

        {/* Filter Status */}
        {Object.values(filters).some(v => v === true || filters.searchTerm) && (
          <div className="mb-4 p-3 bg-purple-50 rounded-xl flex items-center gap-2">
            <Filter className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-purple-700">
              Showing {filteredStudents.length} of {students.length} students
            </span>
          </div>
        )}

        {/* Pagination Controls - Top */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4 bg-white rounded-xl p-4 shadow-md">
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <span className="font-medium">Show</span>
            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-gray-200 focus:border-emerald-400 focus:outline-none bg-gray-50 font-medium"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span className="font-medium">entries</span>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-gray-600"
            >
              <ChevronLeft className="w-5 h-5" />
              <ChevronLeft className="w-5 h-5 -ml-3" />
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-gray-600"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-2">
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
                    key={i}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-10 h-10 rounded-lg text-base font-semibold transition-all transform ${
                      currentPage === pageNum
                        ? 'bg-emerald-600 text-white shadow-lg scale-110'
                        : 'text-gray-600 hover:bg-gray-100 hover:scale-105'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-gray-600"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-gray-600"
            >
              <ChevronRight className="w-5 h-5" />
              <ChevronRight className="w-5 h-5 -ml-3" />
            </button>
          </div>
          
          <div className="text-sm text-gray-600 font-medium">
            Page <span className="text-emerald-600 font-bold">{currentPage}</span> of <span className="text-emerald-600 font-bold">{totalPages}</span>
          </div>
        </div>

        {/* Score Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-emerald-50 to-blue-50 border-b-2 border-emerald-100">
                  <th className="px-2 sm:px-4 py-3 text-left font-semibold text-gray-700 text-xs sm:text-base">No.</th>
                  <th className="px-2 sm:px-4 py-3 text-left font-semibold text-gray-700 text-xs sm:text-base">Name</th>
                  <th className="px-2 sm:px-4 py-3 text-left font-semibold text-gray-700 text-xs sm:text-base hidden sm:table-cell">ID</th>
                  {showScoreDetails && scoreColumns.map(col => (
                    <th key={col.id} className="px-2 sm:px-4 py-3 text-center font-semibold text-gray-700 text-xs sm:text-base">
                      <div>{col.name}</div>
                      <div className="text-xs text-gray-500">({col.maxScore})</div>
                    </th>
                  ))}
                  <th className="px-2 sm:px-4 py-3 text-center font-semibold text-gray-700 text-xs sm:text-base">
                    <div>Total</div>
                    <div className="text-xs text-gray-500">({maxTotal})</div>
                  </th>
                  <th className="px-2 sm:px-4 py-3 text-center font-semibold text-gray-700 text-xs sm:text-base hidden sm:table-cell">Status</th>
                  <th className="px-2 sm:px-4 py-3 text-center font-semibold text-gray-700 text-xs sm:text-base">Grade</th>
                </tr>
              </thead>
              <tbody>
                {paginatedStudents.map((student, index) => {
                  const total = calculateTotal(student.scores);
                  const percentage = calculatePercentage(total, maxTotal);
                  const gradeInfo = calculateGrade(percentage);
                  const isPassing = percentage >= passingCriteria;
                  const isHighest = student.id === stats.highestStudent.id;
                  const isLowest = student.id === stats.lowestStudent.id;
                  
                  return (
                    <tr 
                      key={student.id} 
                      className={`border-b hover:bg-gray-50 transition-colors duration-200 ${
                        !isPassing ? 'bg-red-50 hover:bg-red-100' : ''
                      } ${isHighest ? 'bg-yellow-50 hover:bg-yellow-100' : ''} ${
                        isLowest ? 'bg-orange-50 hover:bg-orange-100' : ''
                      }`}
                    >
                      <td className="px-2 sm:px-4 py-3 text-xs sm:text-base">
                        <div className="flex items-center gap-1 sm:gap-2">
                          {student.number}
                          {isHighest && <Award className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500" />}
                          {isLowest && <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 text-orange-500" />}
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-3 font-medium text-xs sm:text-base truncate max-w-[100px] sm:max-w-none">{student.name}</td>
                      <td className="px-2 sm:px-4 py-3 text-gray-600 text-xs sm:text-base hidden sm:table-cell">{student.id}</td>
                      {showScoreDetails && scoreColumns.map(col => (
                        <td key={col.id} className="px-2 sm:px-4 py-3">
                          <input
                            type="number"
                            min="0"
                            max={col.maxScore}
                            value={student.scores[col.id] || 0}
                            onChange={(e) => handleScoreChange(student.id, col.id, e.target.value)}
                            className="w-12 sm:w-16 px-1 sm:px-2 py-1 text-center rounded-lg border border-gray-200 focus:border-emerald-400 focus:outline-none transition-colors text-xs sm:text-base"
                          />
                        </td>
                      ))}
                      <td className="px-2 sm:px-4 py-3">
                        <div className="flex flex-col items-center gap-1">
                          <span className="font-semibold text-xs sm:text-base">{total}</span>
                          <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
                            <div 
                              className={`h-1.5 sm:h-2 rounded-full transition-all duration-500 ${
                                isPassing ? 'bg-emerald-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className={`text-xs font-medium ${isPassing ? 'text-emerald-600' : 'text-red-600'}`}>
                            {percentage.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-3 text-center hidden sm:table-cell">
                        <div className="flex items-center justify-center gap-1">
                          {isPassing ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-500" />
                              <span className="text-sm font-medium text-emerald-600">Pass</span>
                            </>
                          ) : (
                            <>
                              <X className="w-4 h-4 text-red-500" />
                              <span className="text-sm font-medium text-red-600">Fail</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-3 text-center">
                        <span className={`inline-flex px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-semibold
                          ${gradeInfo.grade === 'A' ? 'bg-emerald-100 text-emerald-700' : ''}
                          ${gradeInfo.grade === 'B' ? 'bg-blue-100 text-blue-700' : ''}
                          ${gradeInfo.grade === 'C' ? 'bg-yellow-100 text-yellow-700' : ''}
                          ${gradeInfo.grade === 'D' ? 'bg-orange-100 text-orange-700' : ''}
                          ${gradeInfo.grade === 'F' ? 'bg-red-100 text-red-700 animate-pulse' : ''}
                        `}>
                          {gradeInfo.grade}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="bg-white rounded-xl p-3 sm:p-4 shadow-md border border-purple-100">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Average Score</p>
                <p className="text-lg sm:text-xl font-bold text-purple-600">{stats.avg.toFixed(1)}/{maxTotal}</p>
                <p className="text-xs text-gray-500">{(stats.avg/maxTotal*100).toFixed(1)}%</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-3 sm:p-4 shadow-md border border-emerald-100">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 bg-emerald-100 rounded-lg">
                <Award className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Highest Score</p>
                <p className="text-lg sm:text-xl font-bold text-emerald-600">{stats.max}/{maxTotal}</p>
                <p className="text-xs text-gray-500 truncate">{stats.highestStudent.name}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-3 sm:p-4 shadow-md border border-orange-100">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 bg-orange-100 rounded-lg">
                <TrendingDown className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Lowest Score</p>
                <p className="text-lg sm:text-xl font-bold text-orange-600">{stats.min}/{maxTotal}</p>
                <p className="text-xs text-gray-500 truncate">{stats.lowestStudent.name}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-3 sm:p-4 shadow-md border border-blue-100">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 bg-blue-100 rounded-lg">
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-600">Pass/Fail ({passingCriteria}%)</p>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold text-sm">✅ {stats.passCount}</span>
                  <span className="text-red-600 font-bold text-sm">❌ {stats.failCount}</span>
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  {((stats.passCount/students.length)*100).toFixed(0)}% pass rate
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Students Below Criteria Alert */}
        {stats.belowCriteriaStudents.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 sm:p-4 mb-6">
            <div className="flex items-start gap-2 sm:gap-3">
              <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-800 mb-2 text-sm sm:text-base">
                  Students Below {passingCriteria}% Criteria ({stats.belowCriteriaStudents.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {stats.belowCriteriaStudents.map(student => {
                    const total = calculateTotal(student.scores);
                    const percentage = calculatePercentage(total, maxTotal);
                    return (
                      <div key={student.id} className="flex items-center justify-between bg-white rounded-lg px-2 sm:px-3 py-1.5 sm:py-2">
                        <span className="text-xs sm:text-sm font-medium truncate mr-2">{student.name}</span>
                        <span className="text-xs sm:text-sm text-red-600 font-semibold">{percentage.toFixed(1)}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Score Column Config Modal */}
      <Modal isOpen={showColumnModal} onClose={() => setShowColumnModal(false)}>
        <div className="p-4 sm:p-6">
          <div className="mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Configure Score Columns</h2>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>{selectedSubject.icon}</span>
              <span>{selectedSubject.name}</span>
              <span>•</span>
              <span>{selectedClass.icon}</span>
              <span>{selectedClass.name}</span>
            </div>
          </div>

          <div className="space-y-3 mb-4 sm:mb-6 max-h-72 sm:max-h-96 overflow-y-auto">
            {tempColumns.map((col, index) => (
              <div key={col.id} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-gray-50 rounded-lg">
                <span className="text-base sm:text-lg">📝</span>
                <input
                  type="text"
                  placeholder="Activity name"
                  value={col.name}
                  onChange={(e) => handleUpdateTempColumn(col.id, 'name', e.target.value)}
                  className="flex-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg border border-gray-200 focus:border-emerald-400 focus:outline-none text-sm sm:text-base"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={col.maxScore}
                  onChange={(e) => handleUpdateTempColumn(col.id, 'maxScore', parseInt(e.target.value) || 0)}
                  className="w-16 sm:w-20 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg border border-gray-200 focus:border-emerald-400 focus:outline-none text-center text-sm sm:text-base"
                />
                <button
                  onClick={() => handleRemoveColumn(col.id)}
                  className="p-1.5 sm:p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={handleAddColumn}
            className="w-full py-2.5 sm:py-3 border-2 border-dashed border-emerald-300 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors flex items-center justify-center gap-2 mb-4 text-sm sm:text-base"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>Add Activity</span>
          </button>

          <div className="bg-emerald-50 p-3 sm:p-4 rounded-lg mb-4 sm:mb-6">
            <p className="text-sm text-emerald-700 font-medium">
              Total Score: {tempColumns.reduce((sum, col) => sum + col.maxScore, 0)} points
            </p>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={() => setShowColumnModal(false)}
              className="px-4 sm:px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors text-sm sm:text-base"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveColumns}
              className="px-4 sm:px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors text-sm sm:text-base"
            >
              Save Changes
            </button>
          </div>
        </div>
      </Modal>

      {/* Passing Criteria Modal */}
      <Modal isOpen={showPassingModal} onClose={() => setShowPassingModal(false)}>
        <div className="p-4 sm:p-6">
          <div className="mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Set Passing Criteria</h2>
            <p className="text-sm text-gray-600">Configure the minimum percentage required to pass</p>
          </div>

          <div className="space-y-4 mb-4 sm:mb-6">
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {[30, 40, 50, 60, 70].map(percent => (
                <button
                  key={percent}
                  onClick={() => setPassingCriteria(percent)}
                  className={`py-2 sm:py-3 px-2 sm:px-4 rounded-xl font-medium transition-all text-sm sm:text-base ${
                    passingCriteria === percent
                      ? 'bg-emerald-600 text-white shadow-lg'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  {percent}%
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              <label className="text-sm font-medium text-gray-700">Custom:</label>
              <input
                type="number"
                min="0"
                max="100"
                value={passingCriteria}
                onChange={(e) => setPassingCriteria(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                className="w-20 sm:w-24 px-3 py-2 rounded-lg border border-gray-200 focus:border-emerald-400 focus:outline-none text-center text-sm sm:text-base"
              />
              <span className="text-sm text-gray-600">%</span>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
            <div className="flex items-start gap-2 sm:gap-3">
              <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-blue-800 font-medium mb-1">Impact Preview</p>
                <p className="text-sm text-blue-700">
                  With {passingCriteria}% criteria: {stats.passCount} students will pass, 
                  {' '}{stats.failCount} will fail
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={() => setShowPassingModal(false)}
              className="px-4 sm:px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors text-sm sm:text-base"
            >
              Cancel
            </button>
            <button
              onClick={() => setShowPassingModal(false)}
              className="px-4 sm:px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors text-sm sm:text-base"
            >
              Apply
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Gradebook;