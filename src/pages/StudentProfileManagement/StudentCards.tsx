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

interface StudentCardsProps {
  students: Student[];
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
  onView: (student: Student) => void;
}

export default function StudentCards({ students, onEdit, onDelete, onView }: StudentCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {students.map((student) => (
        <div key={student.id} className="border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 dark:border-gray-800">
          <div className="p-4">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 overflow-hidden rounded-full">
                <img
                  src={student.profileImage}
                  alt={`${student.firstName} ${student.lastName}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-medium text-gray-800 dark:text-white/90">
                  {student.firstName} {student.lastName}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  ID: {student.studentId}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Classroom: {student.classroom}
                </p>
              </div>
            </div>
            <div className="flex justify-end space-x-2">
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
          </div>
        </div>
      ))}
    </div>
  );
}