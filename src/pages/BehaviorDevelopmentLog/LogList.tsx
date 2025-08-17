import { FiEdit2, FiPaperclip, FiTrash2 } from "react-icons/fi";

interface LogEntry {
  id: string;
  studentId: string;
  type: 'behavior' | 'development';
  dateTime: string;
  description: string;
  attachment?: string;
  teacherNotes?: string;
}

interface Student {
  id: string;
  firstName: string;
  lastName: string;
}

interface LogListProps {
  logs: LogEntry[];
  students: Student[];
  onEdit: (log: LogEntry) => void;
  onDelete: (log: LogEntry) => void;
}

export default function LogList({ logs, students, onEdit, onDelete }: LogListProps) {
  const getStudentName = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    return student ? `${student.firstName} ${student.lastName}` : "Unknown Student";
  };

  const formatDateTime = (dateTime: string) => {
    const date = new Date(dateTime);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {logs.map(log => (
        <div 
          key={log.id} 
          className={`border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 ${
            log.type === 'behavior' ? 'border-red-200' : 'border-green-200'
          }`}
        >
          <div className="p-4">
            <div className="flex justify-between items-start mb-2">
              <span className={`px-2 py-1 rounded-full text-xs ${
                log.type === 'behavior' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
              }`}>
                {log.type === 'behavior' ? 'Behavior' : 'Development'}
              </span>
              <span className="text-sm text-gray-500">
                {formatDateTime(log.dateTime)}
              </span>
            </div>
            
            <h3 className="font-medium text-gray-800 mb-1">
              {getStudentName(log.studentId)}
            </h3>
            
            <p className="text-sm text-gray-600 mb-3">
              {log.description}
            </p>
            
            {log.attachment && (
              <div className="flex items-center text-sm text-blue-600 mb-3">
                <FiPaperclip className="mr-1" />
                <span>Attachment</span>
              </div>
            )}
            
            {log.teacherNotes && (
              <div className="bg-gray-50 p-3 rounded-md mb-3">
                <p className="text-xs text-gray-500">Teacher Notes:</p>
                <p className="text-sm text-gray-700">{log.teacherNotes}</p>
              </div>
            )}
            
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => onEdit(log)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-md"
                aria-label="Edit"
              >
                <FiEdit2 size={18} />
              </button>
              <button
                onClick={() => onDelete(log)}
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