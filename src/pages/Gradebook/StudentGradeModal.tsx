import { FiX } from "react-icons/fi";

interface Student {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
}

interface Assessment {
  id: string;
  name: string;
  weight: number;
  maxScore: number;
}

interface Subject {
  id: string;
  name: string;
  assessments: Assessment[];
}

interface Grade {
  studentId: string;
  assessmentId: string;
  score: number | null;
}

interface StudentGradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  subject: Subject | null;
  grades: Grade[];
  calculateGrade: (studentId: string) => { percentage: number; letterGrade: string } | null;
}

export default function StudentGradeModal({
  isOpen,
  onClose,
  student,
  subject,
  grades,
  calculateGrade
}: StudentGradeModalProps) {
  if (!isOpen || !student || !subject) return null;

  const gradeInfo = calculateGrade(student.id);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={onClose}></div>
        </div>
        
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-start">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {student.firstName} {student.lastName} - {subject.name} Grades
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <FiX size={24} />
              </button>
            </div>
            
            <div className="mt-6">
              <div className="mb-4">
                <h4 className="text-md font-medium text-gray-900 mb-2">
                  Student Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Student ID</p>
                    <p className="text-sm font-medium">{student.studentId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="text-sm font-medium">{student.firstName} {student.lastName}</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-4">
                <h4 className="text-md font-medium text-gray-900 mb-2">
                  Assessment Scores
                </h4>
                <div className="space-y-3">
                  {subject.assessments.map(assessment => {
                    const grade = grades.find(
                      g => g.studentId === student.id && g.assessmentId === assessment.id
                    );
                    return (
                      <div key={assessment.id} className="flex justify-between items-center border-b pb-2">
                        <div>
                          <p className="text-sm font-medium">{assessment.name}</p>
                          <p className="text-xs text-gray-500">Weight: {assessment.weight * 100}% • Max: {assessment.maxScore}</p>
                        </div>
                        <p className="text-sm font-medium">
                          {grade?.score !== null && grade?.score !== undefined 
                            ? `${grade.score} (${((grade.score / assessment.maxScore) * 100).toFixed(1)}%)` 
                            : "Not graded"}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-md">
                <h4 className="text-md font-medium text-gray-900 mb-2">
                  Final Grade
                </h4>
                {gradeInfo ? (
                  <div className="flex items-center space-x-4">
                    <div className={`px-4 py-3 rounded-lg ${
                      gradeInfo.letterGrade === 'A' ? 'bg-green-100 text-green-800' :
                      gradeInfo.letterGrade === 'B' ? 'bg-blue-100 text-blue-800' :
                      gradeInfo.letterGrade === 'C' ? 'bg-yellow-100 text-yellow-800' :
                      gradeInfo.letterGrade === 'D' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      <span className="text-2xl font-bold">{gradeInfo.letterGrade}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{gradeInfo.percentage.toFixed(1)}%</p>
                      <p className="text-xs text-gray-500">Weighted average</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Incomplete - Not all assessments have been graded</p>
                )}
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={onClose}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}