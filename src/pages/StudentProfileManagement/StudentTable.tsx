import { FiEdit2, FiEye, FiTrash2 } from "react-icons/fi";

interface Student {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  classroom: string;
  birthDate: string;
  parentName: string;
  parentPhone: string;
  profileImage: string;
}

interface StudentTableProps {
  students: Student[];
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
  onView: (student: Student) => void;
}

export default function StudentTable({ students, onEdit, onDelete, onView }: StudentTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
      <div className="max-w-full overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-gray-100 dark:border-white/[0.05]">
            <tr>
              <th className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                Profile
              </th>
              <th className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                Student ID
              </th>
              <th className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                Name
              </th>
              <th className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                Classroom
              </th>
              <th className="px-5 py-3 font-medium text-gray-500 text-start text-xs dark:text-gray-400">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {students.map((student) => (
              <tr key={student.id}>
                <td className="px-5 py-4 sm:px-6 text-start">
                  <div className="w-10 h-10 overflow-hidden rounded-full">
                    <img
                      width={40}
                      height={40}
                      src={student.profileImage}
                      alt={`${student.firstName} ${student.lastName}`}
                      className="object-cover"
                    />
                  </div>
                </td>
                <td className="px-5 py-4 text-gray-500 text-start text-sm dark:text-gray-400">
                  {student.studentId}
                </td>
                <td className="px-5 py-4 text-gray-800 text-start text-sm dark:text-white/90">
                  {student.firstName} {student.lastName}
                </td>
                <td className="px-5 py-4 text-gray-500 text-start text-sm dark:text-gray-400">
                  {student.classroom}
                </td>
                <td className="px-5 py-4 text-gray-500 text-start text-sm dark:text-gray-400">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => onView(student)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-md"
                      aria-label="View profile"
                    >
                      <FiEye size={18} />
                    </button>
                    <button
                      onClick={() => onEdit(student)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-md"
                      aria-label="Edit"
                    >
                      <FiEdit2 size={18} />
                    </button>
                    <button
                      onClick={() => onDelete(student)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-md"
                      aria-label="Delete"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}