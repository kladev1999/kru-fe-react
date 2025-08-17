import { useEffect, useState } from "react";
import { FiAlertCircle, FiX } from "react-icons/fi";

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

interface Grade {
  studentId: string;
  assessmentId: string;
  score: number | null;
}

interface GradeInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  assessments: Assessment[];
  existingGrades: Grade[];
  onSave: (grades: Grade[]) => void;
  isLoading: boolean;
}

export default function GradeInputModal({
  isOpen,
  onClose,
  students,
  assessments,
  existingGrades,
  onSave,
  isLoading
}: GradeInputModalProps) {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    if (isOpen) {
      // Initialize grades with existing data or empty values
      const initialGrades: Grade[] = [];
      students.forEach(student => {
        assessments.forEach(assessment => {
          const existingGrade = existingGrades.find(
            g => g.studentId === student.id && g.assessmentId === assessment.id
          );
          initialGrades.push({
            studentId: student.id,
            assessmentId: assessment.id,
            score: existingGrade?.score ?? null
          });
        });
      });
      setGrades(initialGrades);
      setErrors({});
    }
  }, [isOpen, students, assessments, existingGrades]);

  const handleScoreChange = (studentId: string, assessmentId: string, value: string) => {
    const numericValue = value === "" ? null : parseFloat(value);
    
    setGrades(prevGrades => 
      prevGrades.map(grade => 
        grade.studentId === studentId && grade.assessmentId === assessmentId
          ? { ...grade, score: numericValue }
          : grade
      )
    );
  };

  const validateGrades = () => {
    const newErrors: {[key: string]: string} = {};
    
    grades.forEach(grade => {
      const assessment = assessments.find(a => a.id === grade.assessmentId);
      if (!assessment) return;
      
      const key = `${grade.studentId}-${grade.assessmentId}`;
      
      if (grade.score === null) {
        newErrors[key] = "Score is required";
      } else if (grade.score < 0) {
        newErrors[key] = "Score cannot be negative";
      } else if (grade.score > assessment.maxScore) {
        newErrors[key] = `Score cannot exceed ${assessment.maxScore}`;
      } else if (isNaN(grade.score)) {
        newErrors[key] = "Invalid number";
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateGrades()) {
      onSave(grades);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={onClose}></div>
        </div>
        
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-start">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Enter Grades
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <FiX size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="mt-4">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Student
                      </th>
                      {assessments.map(assessment => (
                        <th key={assessment.id} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {assessment.name} (Max: {assessment.maxScore})
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {students.map(student => (
                      <tr key={student.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {student.firstName} {student.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {student.studentId}
                          </div>
                        </td>
                        {assessments.map(assessment => {
                          const grade = grades.find(
                            g => g.studentId === student.id && g.assessmentId === assessment.id
                          );
                          const errorKey = `${student.id}-${assessment.id}`;
                          const error = errors[errorKey];
                          
                          return (
                            <td key={assessment.id} className="px-6 py-4 whitespace-nowrap">
                              <div className="relative">
                                <input
                                  type="number"
                                  min="0"
                                  max={assessment.maxScore}
                                  step="0.1"
                                  className={`w-24 px-3 py-2 border ${error ? 'border-red-300' : 'border-gray-300'} rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                                  value={grade?.score ?? ""}
                                  onChange={(e) => handleScoreChange(student.id, assessment.id, e.target.value)}
                                />
                                {error && (
                                  <div className="absolute mt-1 flex items-center text-red-500 text-xs">
                                    <FiAlertCircle className="mr-1" />
                                    {error}
                                  </div>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Saving...' : 'Save Grades'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}