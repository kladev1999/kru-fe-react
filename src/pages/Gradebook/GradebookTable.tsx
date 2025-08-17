import { FiEye } from "react-icons/fi";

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

interface GradebookTableProps {
  students: Student[];
  assessments: Assessment[];
  grades: Grade[];
  calculateGrade: (studentId: string) => { percentage: number; letterGrade: string } | null;
  onViewStudent: (student: Student) => void;
}

export default function GradebookTable({
  students,
  assessments,
  grades,
  calculateGrade,
  onViewStudent
}: GradebookTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Student ID
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Name
            </th>
            {assessments.map(assessment => (
              <th key={assessment.id} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {assessment.name} ({assessment.weight * 100}%)
              </th>
            ))}
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Grade
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {students.map(student => {
            const gradeInfo = calculateGrade(student.id);
            return (
              <tr key={student.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {student.studentId}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {student.firstName} {student.lastName}
                </td>
                {assessments.map(assessment => {
                  const grade = grades.find(
                    g => g.studentId === student.id && g.assessmentId === assessment.id
                  );
                  return (
                    <td key={assessment.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {grade?.score !== null && grade?.score !== undefined 
                        ? `${grade.score}/${assessment.maxScore}` 
                        : "-"}
                    </td>
                  );
                })}
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  {gradeInfo ? (
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      gradeInfo.letterGrade === 'A' ? 'bg-green-100 text-green-800' :
                      gradeInfo.letterGrade === 'B' ? 'bg-blue-100 text-blue-800' :
                      gradeInfo.letterGrade === 'C' ? 'bg-yellow-100 text-yellow-800' :
                      gradeInfo.letterGrade === 'D' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {gradeInfo.letterGrade} ({gradeInfo.percentage.toFixed(1)}%)
                    </span>
                  ) : (
                    <span className="text-gray-500">Incomplete</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <button
                    onClick={() => onViewStudent(student)}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    <FiEye size={18} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}