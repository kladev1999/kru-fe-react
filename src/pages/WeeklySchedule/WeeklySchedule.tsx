import {
  closestCorners,
  DndContext,
  DragEndEvent,
  MouseSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  AlertCircle,
  BarChart3,
  Bell,
  Calendar,
  Check,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Cloud,
  Coffee,
  Download,
  Edit2,
  FileText,
  Filter,
  Flag,
  Flower,
  FolderOpen,
  Heart,
  Home,
  MessageSquare,
  PenTool,
  Plus,
  Printer,
  Settings,
  Sparkles,
  Star,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Modal } from "../../components/ui/modal";
import { Classroom, classroomService } from "../../services/classroom";
import { scheduleService } from "../../services/schedule";
import { Subject, subjectService } from "../../services/subject";

// Types
interface Lesson {
  id: string;
  dayOfWeek: string;
  date: string;
  startTime: string;
  endTime: string;
  subjectId: string;
  subjectName: string;
  classroomId: string;
  classroomName: string;
  classCode: string;
  teacherId: string;
  lessonType: "Normal" | "Special" | "Activity";
  isRecurring: boolean;
  notes?: string;
  academicYear: string;
  term: string;
}

// Time slots as individual times
const timeSlots = [
  "06:00",
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
];

// Configurable days - includes weekends
const daysOfWeek = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const dayIcons = {
  Monday: <Sun className="w-5 h-5 text-yellow-500" />,
  Tuesday: <Cloud className="w-5 h-5 text-blue-500" />,
  Wednesday: <Flower className="w-5 h-5 text-pink-500" />,
  Thursday: <Star className="w-5 h-5 text-purple-500" />,
  Friday: <Heart className="w-5 h-5 text-red-500" />,
  Saturday: <Sparkles className="w-5 h-5 text-indigo-500" />,
  Sunday: <Coffee className="w-5 h-5 text-amber-500" />,
};

// Academic years and terms
const academicYears = ["2567", "2568", "2569"];
const terms = ["1", "2", "Summer"];

// Helper functions
const getWeekDates = (baseDate: Date) => {
  const week = [];
  const startOfWeek = new Date(baseDate);
  const day = startOfWeek.getDay();
  const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
  startOfWeek.setDate(diff);

  for (let i = 0; i < 7; i++) {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + i);
    week.push(date);
  }
  return week;
};

const formatDate = (date: Date) => {
  return date.toISOString().split("T")[0];
};

const getWeekNumber = (date: Date) => {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor(
    (date.getTime() - firstDayOfYear.getTime()) / (24 * 60 * 60 * 1000)
  );
  return Math.ceil((days + firstDayOfYear.getDay() + 1) / 7);
};



const parseTimeToMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const getTimeSlotIndex = (time: string) => {
  return timeSlots.findIndex((slot) => slot === time);
};

const getTimeSlotSpan = (startTime: string, endTime: string) => {
  const startIndex = getTimeSlotIndex(startTime);
  const endIndex = getTimeSlotIndex(endTime);

  if (startIndex === -1 || endIndex === -1) return 1;

  return Math.max(1, endIndex - startIndex);
};

const getCurrentTimeSlot = () => {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentTime = `${String(currentHour).padStart(2, "0")}:${String(
    currentMinute
  ).padStart(2, "0")}`;

  for (let i = 0; i < timeSlots.length - 1; i++) {
    if (currentTime >= timeSlots[i] && currentTime < timeSlots[i + 1]) {
      return timeSlots[i];
    }
  }
  return null;
};

const downloadScheduleAsPDF = () => {
  alert("PDF download functionality would be implemented here");
};

const printSchedule = () => {
  alert("Print functionality would be implemented here");
};

const compareTimeString = (a: string, b: string) => {
  const [ah, am] = a.split(":").map(Number);
  const [bh, bm] = b.split(":").map(Number);
  if (ah !== bh) return ah - bh;
  return am - bm;
};

// New function to calculate available time slots
const getAvailableSlots = (
  existingLessons: Lesson[],
  day: string,
  date: string
) => {
  // Get all lessons for this day (recurring or matching date)
  const dayLessons = existingLessons
    .filter(
      (lesson) =>
        lesson.dayOfWeek === day && (lesson.isRecurring || lesson.date === date)
    )
    .sort(
      (a, b) =>
        parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime)
    );

  // If no lessons, the whole day is available
  if (dayLessons.length === 0) {
    return [{ start: "06:00", end: "22:00" }];
  }

  const availableSlots = [];
  const dayStart = "06:00";
  const dayEnd = "22:00";

  // Check before first lesson
  const firstLesson = dayLessons[0];
  if (dayStart < firstLesson.startTime) {
    availableSlots.push({ start: dayStart, end: firstLesson.startTime });
  }

  // Check between lessons
  for (let i = 0; i < dayLessons.length - 1; i++) {
    const currentLesson = dayLessons[i];
    const nextLesson = dayLessons[i + 1];

    if (currentLesson.endTime < nextLesson.startTime) {
      availableSlots.push({
        start: currentLesson.endTime,
        end: nextLesson.startTime,
      });
    }
  }

  // Check after last lesson
  const lastLesson = dayLessons[dayLessons.length - 1];
  if (lastLesson.endTime < dayEnd) {
    availableSlots.push({ start: lastLesson.endTime, end: dayEnd });
  }

  return availableSlots;
};

// New function to check if a time slot is available
const isTimeSlotAvailable = (
  existingLessons: Lesson[],
  day: string,
  date: string,
  startTime: string,
  endTime: string
) => {
  const availableSlots = getAvailableSlots(existingLessons, day, date);
  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = parseTimeToMinutes(endTime);

  return availableSlots.some((slot) => {
    const slotStart = parseTimeToMinutes(slot.start);
    const slotEnd = parseTimeToMinutes(slot.end);
    return startMinutes >= slotStart && endMinutes <= slotEnd;
  });
};

// New function to generate time options for a given available slot
const generateTimeOptions = (
  availableSlot: { start: string; end: string },
  step: number = 60
) => {
  const options = [];
  const startMinutes = parseTimeToMinutes(availableSlot.start);
  const endMinutes = parseTimeToMinutes(availableSlot.end);

  for (let minutes = startMinutes; minutes < endMinutes; minutes += step) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const timeString = `${String(hours).padStart(2, "0")}:${String(
      mins
    ).padStart(2, "0")}`;
    options.push(timeString);
  }

  return options;
};

export default function TeacherWeeklySchedule() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);

  const [currentWeekStart, setCurrentWeekStart] = useState(new Date());
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<Partial<Lesson>>({
    lessonType: "Normal",
    isRecurring: false,
    academicYear: "2568",
    term: "1",
    teacherId: "TEACHER_001",
  });
  const [currentTimeSlot, setCurrentTimeSlot] = useState<string | null>(null);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("2568");
  const [selectedTerm, setSelectedTerm] = useState("1");
  const [visibleDays, setVisibleDays] = useState<string[]>([
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
  ]);
  const [visibleTimeSlots, setVisibleTimeSlots] = useState<string[]>([
    "08:00",
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
  ]);
  const [timeConflictError, setTimeConflictError] = useState<string | null>(
    null
  );

  const sensors = useSensors(useSensor(PointerSensor), useSensor(MouseSensor));

  const weekDates = getWeekDates(currentWeekStart);
  const weekNumber = getWeekNumber(currentWeekStart);
  const currentDayName =
    daysOfWeek[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTimeSlot(getCurrentTimeSlot());
    }, 60000);

    setCurrentTimeSlot(getCurrentTimeSlot());

    return () => clearInterval(interval);
  }, []);

  const navigateWeek = (direction: "prev" | "next") => {
    const newDate = new Date(currentWeekStart);
    newDate.setDate(
      currentWeekStart.getDate() + (direction === "next" ? 7 : -7)
    );
    setCurrentWeekStart(newDate);
  };

  const handleEmptySlotClick = (day: string, timeSlot: string) => {
    const dayIndex = daysOfWeek.indexOf(day);
    const date = formatDate(weekDates[dayIndex]);
    const timeSlotIndex = getTimeSlotIndex(timeSlot);
    const endTime = timeSlots[timeSlotIndex + 1] || "23:00";

    setFormData({
      dayOfWeek: day,
      date,
      startTime: timeSlot,
      endTime: endTime,
      lessonType: "Normal",
      isRecurring: false,
      academicYear: selectedAcademicYear,
      term: selectedTerm,
      teacherId: "TEACHER_001",
    });
    setIsCreating(true);
    setSelectedLesson(null);
    setShowLessonModal(true);
  };

  const handleLessonClick = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setFormData(lesson);
    setIsCreating(false);
    setShowLessonModal(true);
  };

  const handleActionClick = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setShowActionModal(true);
  };

  const handleSave = async () => {
  if (
    !formData.dayOfWeek ||
    !formData.startTime ||
    !formData.endTime ||
    !formData.subjectId ||
    !formData.classroomId
  ) {
    alert("Please fill in all required fields");
    return;
  }

  // ตรวจเวลาซ้อนฝั่งหน้า (ฝั่งหลังบ้านต้องตรวจซ้ำอีกชั้น)
  if (
    isCreating ||
    (selectedLesson &&
      (formData.startTime !== selectedLesson.startTime ||
        formData.endTime !== selectedLesson.endTime ||
        formData.dayOfWeek !== selectedLesson.dayOfWeek))
  ) {
    const dayIndex = daysOfWeek.indexOf(formData.dayOfWeek);
    const date = formatDate(weekDates[dayIndex]);

    const isAvailable = isTimeSlotAvailable(
      isCreating ? lessons : lessons.filter((l) => l.id !== selectedLesson?.id),
      formData.dayOfWeek,
      date,
      formData.startTime!,
      formData.endTime!
    );

    if (!isAvailable) {
      setTimeConflictError("This time slot conflicts with an existing lesson");
      return;
    }
  }

  // คำนวณ/สำรองค่า date: ถ้า recurring ให้ส่ง null, ถ้าไม่ recurring แต่ยังไม่มี date ให้คำนวณจากสัปดาห์ปัจจุบัน
  const dayIdx = daysOfWeek.indexOf(formData.dayOfWeek!);
  const computedDate = formatDate(weekDates[dayIdx]);
  const payload = {
    dayOfWeek: formData.dayOfWeek!,
    date: formData.isRecurring ? null : (formData.date ?? computedDate),
    startTime: formData.startTime!,
    endTime: formData.endTime!,
    subjectId: formData.subjectId!,
    classroomId: formData.classroomId!,
    lessonType:
      (formData.lessonType as "Normal" | "Special" | "Activity") ?? "Normal",
    isRecurring: !!formData.isRecurring,
    notes: formData.notes,
    academicYear: selectedAcademicYear,
    term: selectedTerm,
  };

  try {
    // สร้างหรือแก้ไข
    if (isCreating) {
      await scheduleService.createLesson(payload);
    } else if (selectedLesson) {
      await scheduleService.updateLesson(selectedLesson.id, payload);
    }

    // รีโหลดตารางสัปดาห์จาก API ให้ state ตรงกับฐานข้อมูล
    const startDate = formatDate(weekDates[0]);
    const endDate = formatDate(weekDates[6]);
    const data = await scheduleService.getWeeklyLessons(
      selectedAcademicYear,
      selectedTerm,
      startDate,
      endDate
    );

    // เติมชื่อวิชา/ชื่อห้องถ้าหลังบ้านไม่ส่งมา
    const normalized: Lesson[] = data.map((l: any) => {
      const s = subjects.find((x) => x.id === l.subjectId);
      const c = classrooms.find((x) => x.id === l.classroomId);
      return {
        ...l,
        subjectName: l.subjectName ?? s?.subjectName ?? "",
        classroomName: l.classroomName ?? c?.classCode ?? "",
      };
    });

    setLessons(normalized);

    // ปิด modal + รีเซ็ตฟอร์ม/สถานะ
    setShowLessonModal(false);
    setFormData({
      lessonType: "Normal",
      isRecurring: false,
      academicYear: selectedAcademicYear,
      term: selectedTerm,
      teacherId: "TEACHER_001",
    });
    setTimeConflictError(null);
  } catch (err: any) {
    // แสดง error จากหลังบ้าน เช่น กำหนดเวลาชน / ไม่มีสิทธิ์
    const msg =
      err?.response?.data?.message ||
      err?.response?.data?.error ||
      "Failed to save lesson";
    setTimeConflictError(msg);
  }
};


  const handleDelete = async () => {
    if (selectedLesson) {
      await scheduleService.deleteLesson(selectedLesson!.id);
      setShowDeleteConfirm(false);
      setShowLessonModal(false);
    }
  };

  const getLessonForSlot = (day: string, timeSlot: string) => {
    const dayIndex = daysOfWeek.indexOf(day);
    const date = formatDate(weekDates[dayIndex]);

    return lessons.find(
      (lesson) =>
        lesson.dayOfWeek === day &&
        lesson.startTime === timeSlot &&
        ((lesson.isRecurring && lesson.dayOfWeek === day) ||
          (!lesson.isRecurring && lesson.date === date))
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setLessons((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over?.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const filteredLessons = lessons.filter(
    (lesson) =>
      lesson.academicYear === selectedAcademicYear &&
      lesson.term === selectedTerm
  );

  // Group lessons by day and start time
  const groupedLessons: Record<string, Record<string, Lesson>> = {};
  filteredLessons.forEach((lesson) => {
    if (!groupedLessons[lesson.dayOfWeek]) {
      groupedLessons[lesson.dayOfWeek] = {};
    }

    const shouldShowLesson =
      lesson.isRecurring ||
      weekDates.some((weekDate) => formatDate(weekDate) === lesson.date);

    if (shouldShowLesson) {
      groupedLessons[lesson.dayOfWeek][lesson.startTime] = lesson;
    }
  });

  const shouldSkipTimeSlot = (day: string, timeSlot: string) => {
    const dayIndex = daysOfWeek.indexOf(day);
    const date = formatDate(weekDates[dayIndex]);

    const dayLessons = lessons.filter(
      (lesson) =>
        lesson.dayOfWeek === day &&
        ((lesson.isRecurring && lesson.dayOfWeek === day) ||
          (!lesson.isRecurring && lesson.date === date))
    );

    for (const lesson of dayLessons) {
      const lessonStartIndex = getTimeSlotIndex(lesson.startTime);
      const lessonEndIndex = getTimeSlotIndex(lesson.endTime);
      const currentSlotIndex = getTimeSlotIndex(timeSlot);

      if (
        currentSlotIndex > lessonStartIndex &&
        currentSlotIndex < lessonEndIndex
      ) {
        return true;
      }
    }

    return false;
  };

  // Get available slots for the current form day
  const availableSlots = formData.dayOfWeek
    ? getAvailableSlots(
        isCreating
          ? lessons
          : lessons.filter(
              (l) => !selectedLesson || l.id !== selectedLesson.id
            ),
        formData.dayOfWeek,
        formData.date ||
          formatDate(weekDates[daysOfWeek.indexOf(formData.dayOfWeek)])
      )
    : [];

  // Generate time options for the selected available slot
  const getEndTimeOptions = (startTime: string) => {
    if (!startTime) return [];

    const selectedSlot = availableSlots.find(
      (slot) =>
        parseTimeToMinutes(startTime) >= parseTimeToMinutes(slot.start) &&
        parseTimeToMinutes(startTime) < parseTimeToMinutes(slot.end)
    );

    if (!selectedSlot) return [];

    const startMinutes = parseTimeToMinutes(startTime);
    const slotEndMinutes = parseTimeToMinutes(selectedSlot.end);

    const options = [];
    for (
      let minutes = startMinutes + 60;
      minutes <= slotEndMinutes;
      minutes += 60
    ) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      const timeString = `${String(hours).padStart(2, "0")}:${String(
        mins
      ).padStart(2, "0")}`;
      options.push(timeString);
    }

    return options;
  };
  
  const fetchData = async () => {
    try {
      const [subjectsRes, classroomsRes] = await Promise.all([
        subjectService.getAllSubjects(),
        classroomService.getAllClassrooms(),
      ]);
      setSubjects(subjectsRes);
      setClassrooms(classroomsRes);
    } catch (err) {
      console.error("Error fetching subjects/classrooms", err);
    }
  };
  useEffect(() => {

  fetchData();
}, []);


  const didFetch = useRef(false);

  useEffect(() => {
    if (didFetch.current) return; // กันรอบที่สองตอน dev
    didFetch.current = true;
    // โหลด subjects/classrooms ที่ครูมีสิทธิ์
    (async () => {
      const [subs, rooms] = await Promise.all([
        scheduleService.getMySubjects(selectedAcademicYear, selectedTerm),
        scheduleService.getMyClassrooms(selectedAcademicYear, selectedTerm),
      ]);
      // TODO: ถ้า backend คืนแค่ id ให้ยิง API รายละเอียดชื่อ-โค้ด เพิ่ม หรือคุณสามารถให้ backend เติมชื่อมาเลย
      // setSubjects(...)
      // setClassrooms(...)
    })();
  }, [selectedAcademicYear, selectedTerm]);

  useEffect(() => {
    (async () => {
      const startDate = weekDates[0].toISOString().split("T")[0];
      const endDate = weekDates[6].toISOString().split("T")[0];
      const data = await scheduleService.getWeeklyLessons(
        selectedAcademicYear,
        selectedTerm,
        startDate,
        endDate
      );
      setLessons(data as any); // map ให้เป็นรูป Lesson ในหน้าได้
    })();
  }, [currentWeekStart, selectedAcademicYear, selectedTerm]);

  return (
    <div className=" w-full bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <div className="mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-4">
          <div className="hidden md:flex items-center justify-between p-3">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 rounded-lg">
                  <Calendar className="w-6 h-6 text-emerald-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900">ตารางเรียน</h1>
              </div>
            </div>
            {/* Week Navigation */}
            {/* <div className="flex items-center gap-2 bg-emerald-600 rounded-lg p-1">
                <button
                  onClick={() => navigateWeek("prev")}
                  className="p-2 hover:bg-white rounded-md transition-all group"
                >
                  <ChevronLeft className="w-5 h-5 text-white group-hover:text-emerald-600" />
                </button>
                <div className="px-4 py-2 bg-white rounded-md min-w-[200px] text-center">
                  <h2 className="text-sm font-semibold text-gray-900">
                    สัปดาห์ {weekNumber}
                  </h2>
                  <p className="text-xs text-gray-500">
                    {weekDates[0].toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    -{" "}
                    {weekDates[6].toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <button
                  onClick={() => navigateWeek("next")}
                  className="p-2 hover:bg-white rounded-md transition-all group"
                >
                  <ChevronRight className="w-5 h-5 text-white group-hover:text-emerald-600" />
                </button>
              </div> */}

            {/* Week Navigation - Now Centered */}
            <div className="flex-1 flex items-center justify-center">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigateWeek("prev")}
                  className="p-1 bg-emerald-100 rounded-lg hover:bg-emerald-200 transition-all"
                >
                  <ChevronLeft className="w-7 h-7 text-emerald-700" />
                </button>
                <div className="text-center px-2">
                  <h2 className="text-sm md:text-lg font-semibold text-gray-800">
                    สัปดาห์ {weekNumber}
                  </h2>
                  <p className="text-xs text-gray-600">
                    {weekDates[0].toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    -{" "}
                    {weekDates[6].toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <button
                  onClick={() => navigateWeek("next")}
                  className="p-1 bg-emerald-100 rounded-lg hover:bg-emerald-200 transition-all"
                >
                  <ChevronRight className="w-7 h-7 text-emerald-700" />
                </button>
              </div>
            </div>

            {/* Right Side: Actions */}
            <div className="flex items-center gap-3">
              {/* Filter Toggle Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all"
              >
                <Filter className="w-4 h-4" />
                <span className="text-sm font-medium">Filters</span>
              </button>

              {/* Settings */}
              <button
                onClick={() => setShowSettingsModal(true)}
                className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-all"
              >
                <Settings className="w-5 h-5" />
              </button>

              {/* Create Button - More Prominent */}
              <button
                onClick={() => {
                  setFormData({
                    lessonType: "Normal",
                    isRecurring: false,
                    academicYear: selectedAcademicYear,
                    term: selectedTerm,
                    teacherId: "TEACHER_001",
                  });
                  setIsCreating(true);
                  setSelectedLesson(null);
                  setShowLessonModal(true);
                  fetchData();
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all shadow-sm hover:shadow-md"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">สร้าง</span>
              </button>
            </div>
          </div>

          {/* Mobile Layout */}
          <div className="md:hidden">
            {/* Row 1: Title and Create */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-emerald-600" />
                <h1 className="text-lg font-bold text-gray-900">ตารางเรียน</h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowSettingsModal(true)}
                  className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-all"
                >
                  <Settings className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    setFormData({
                      lessonType: "Normal",
                      isRecurring: false,
                      academicYear: selectedAcademicYear,
                      term: selectedTerm,
                      teacherId: "TEACHER_001",
                    });
                    setIsCreating(true);
                    setSelectedLesson(null);
                    setShowLessonModal(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm font-medium">สร้าง</span>
                </button>
              </div>
            </div>

            {/* Row 2: Week Navigation and Filter */}
            <div className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1 flex-1">
                  <button
                    onClick={() => navigateWeek("prev")}
                    className="p-1 bg-emerald-100 rounded-lg hover:bg-emerald-200 transition-all"
                  >
                    <ChevronLeft className="w-6 h-6 text-emerald-700" />
                  </button>
                  <div className="flex-1 text-center">
                    <h2 className="text-sm font-semibold text-gray-900">
                      สัปดาห์ {weekNumber}
                    </h2>
                    <p className="text-xs text-gray-500">
                      {weekDates[0].toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      -{" "}
                      {weekDates[6].toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <button
                    onClick={() => navigateWeek("next")}
                    className="p-1 bg-emerald-100 rounded-lg hover:bg-emerald-200 transition-all"
                  >
                    <ChevronRight className="w-6 h-6 text-emerald-700" />
                  </button>
                </div>

                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all"
                >
                  <Filter className="w-4 h-4" />
                  <span className="text-sm">Filters</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible Filter Section */}
        {showFilters && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-4 overflow-hidden transition-all duration-300">
            <div className="p-4 md:p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                {/* Academic Year and Term */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
                      Academic Year:
                    </label>
                    <select
                      value={selectedAcademicYear}
                      onChange={(e) => setSelectedAcademicYear(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm bg-white"
                    >
                      {academicYears.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
                      Term:
                    </label>
                    <select
                      value={selectedTerm}
                      onChange={(e) => setSelectedTerm(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm bg-white"
                    >
                      {terms.map((term) => (
                        <option key={term} value={term}>
                          Term {term}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Export Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={printSchedule}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-all"
                  >
                    <Printer className="w-4 h-4" />
                    <span className="text-sm font-medium">Print</span>
                  </button>

                  <button
                    onClick={downloadScheduleAsPDF}
                    className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span className="text-sm font-medium">Download PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl md:rounded-2xl shadow-lg overflow-hidden border border-emerald-100">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-emerald-50 to-teal-50">
                  <th className="p-2 md:p-4 text-left font-semibold text-gray-700 border-b border-r border-emerald-100 sticky left-0 bg-gradient-to-r from-emerald-50 to-teal-50 z-10 w-[64px] md:w-[72px] lg:w-[100px]">
                    <div className="flex items-center gap-1 md:gap-2">
                      <Calendar className="w-4 h-4 md:w-5 md:h-5 text-emerald-600" />
                      <span className="text-xs md:text-sm">Day / Time</span>
                    </div>
                  </th>
                  {visibleTimeSlots.map(
                    (timeSlot, index) =>
                      index < visibleTimeSlots.length - 1 && (
                        <th
                          key={`${timeSlot}-${visibleTimeSlots[index + 1]}`}
                          className={`p-2 md:p-4 text-center font-semibold text-gray-700 border-b border-emerald-100 min-w-[100px] md:min-w-[120px] relative ${
                            currentTimeSlot === timeSlot ? "bg-emerald-50" : ""
                          }`}
                        >
                          <div className="flex flex-col items-center gap-1">
                            <Clock className="w-3 h-3 md:w-4 md:h-4 text-emerald-600" />
                            <span className="text-xs md:text-sm">
                              {timeSlot} - {visibleTimeSlots[index + 1]}
                            </span>
                            {currentTimeSlot === timeSlot && (
                              <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500 animate-pulse"></div>
                            )}
                          </div>
                        </th>
                      )
                  )}
                </tr>
              </thead>
              <tbody>
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCorners}
                  onDragEnd={handleDragEnd}
                  modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                >
                  <SortableContext
                    items={filteredLessons}
                    strategy={verticalListSortingStrategy}
                  >
                    {visibleDays.map((day) => {
                      const isToday = currentDayName === day;
                      const dayIndex = daysOfWeek.indexOf(day);
                      return (
                        <tr
                          key={day}
                          className={`hover:bg-gray-50 transition-colors duration-200 ${
                            isToday ? "bg-emerald-50" : ""
                          }`}
                        >
                          <td
                            className={`p-2 md:p-4 font-medium border-r border-b border-gray-100 sticky left-0 z-10 w-[64px] md:w-[72px] lg:w-[100px] ${
                              isToday
                                ? "bg-emerald-100 text-emerald-800 border-t-4 border-t-emerald-500"
                                : "bg-gray-50 text-gray-700"
                            }`}
                          >
                            <div className="flex items-center gap-1 md:gap-2">
                              {dayIcons[day as keyof typeof dayIcons]}
                              <div className="overflow-hidden">
                                <div className="font-semibold text-xs md:text-sm truncate">
                                  {day}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {weekDates[dayIndex]?.toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                    }
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          {visibleTimeSlots.map((timeSlot, index) => {
                            if (index >= visibleTimeSlots.length - 1)
                              return null;

                            if (shouldSkipTimeSlot(day, timeSlot)) {
                              return null;
                            }

                            const lesson = groupedLessons[day]?.[timeSlot];
                            const isCurrentTimeSlot =
                              currentTimeSlot === timeSlot && isToday;
                            const timeSlotSpan = lesson
                              ? getTimeSlotSpan(
                                  lesson.startTime,
                                  lesson.endTime
                                )
                              : 1;

                            return (
                              <td
                                key={`${day}-${timeSlot}`}
                                colSpan={timeSlotSpan}
                                className={`p-1 md:p-2 border-b border-gray-100 relative group min-w-[100px] md:min-w-[120px] ${
                                  isCurrentTimeSlot ? "bg-emerald-50" : ""
                                }`}
                              >
                                {lesson ? (
                                  <div
                                    onClick={() => handleActionClick(lesson)}
                                    className={`p-2 md:p-3 rounded-lg cursor-pointer transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg h-full ${
                                      lesson.lessonType === "Activity"
                                        ? "bg-gradient-to-br from-purple-100 to-pink-100 border border-purple-200"
                                        : lesson.lessonType === "Special"
                                        ? "bg-gradient-to-br from-amber-100 to-orange-100 border border-amber-200"
                                        : "bg-gradient-to-br from-emerald-100 to-teal-100 border border-emerald-200"
                                    } ${
                                      isCurrentTimeSlot
                                        ? "ring-2 ring-emerald-500"
                                        : ""
                                    }`}
                                  >
                                    <div className="flex items-start justify-between mb-1">
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleLessonClick(lesson);
                                        }}
                                        className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                      >
                                        <Edit2 className="w-3 h-3 md:w-4 md:h-4 text-gray-600 hover:text-emerald-600" />
                                      </button>
                                    </div>
                                    <div className="space-y-1">
                                      <p className="font-semibold text-gray-800 text-xs md:text-sm">
                                        {lesson.subjectName}
                                      </p>
                                      <p className="text-xs text-gray-600 flex items-center gap-1">
                                        <Home className="w-2 h-2 md:w-3 md:h-3" />
                                        {lesson.classCode}
                                      </p>
                                      <p className="text-xs text-gray-500">
                                        {lesson.startTime} - {lesson.endTime}
                                      </p>
                                    </div>
                                    {lesson.isRecurring && (
                                      <div className="absolute top-1 right-1">
                                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div
                                    onClick={() =>
                                      handleEmptySlotClick(day, timeSlot)
                                    }
                                    className={`h-full min-h-[60px] md:min-h-[80px] flex flex-col items-center justify-center cursor-pointer rounded-lg border-2 border-dashed border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-300 group ${
                                      isCurrentTimeSlot ? "bg-emerald-50" : ""
                                    }`}
                                  >
                                    <Coffee className="w-4 h-4 md:w-5 md:h-5 text-gray-300 group-hover:text-emerald-400 transition-colors duration-300 mb-1" />
                                    <p className="text-xs text-gray-400 group-hover:text-emerald-600 transition-colors duration-300">
                                      Empty...
                                    </p>
                                    <Plus className="w-3 h-3 md:w-4 md:h-4 text-gray-300 group-hover:text-emerald-500 transition-all duration-300 transform group-hover:scale-110 mt-1" />
                                  </div>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </SortableContext>
                </DndContext>
              </tbody>
            </table>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 md:mt-6 bg-white rounded-lg md:rounded-xl shadow-md p-3 md:p-4 border border-emerald-100">
          <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs md:text-sm">
            <div className="flex items-center gap-1 md:gap-2">
              <div className="w-3 h-3 md:w-4 md:h-4 bg-gradient-to-br from-emerald-100 to-teal-100 rounded border border-emerald-200" />
              <span className="text-gray-600">Regular Class</span>
            </div>
            <div className="flex items-center gap-1 md:gap-2">
              <div className="w-3 h-3 md:w-4 md:h-4 bg-gradient-to-br from-amber-100 to-orange-100 rounded border border-amber-200" />
              <span className="text-gray-600">Special Session</span>
            </div>
            <div className="flex items-center gap-1 md:gap-2">
              <div className="w-3 h-3 md:w-4 md:h-4 bg-gradient-to-br from-purple-100 to-pink-100 rounded border border-purple-200" />
              <span className="text-gray-600">Activity</span>
            </div>
            <div className="flex items-center gap-1 md:gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-gray-600">Recurring Weekly</span>
            </div>
            <div className="flex items-center gap-1 md:gap-2">
              <div className="w-3 h-1 md:w-4 md:h-1 bg-emerald-500 animate-pulse" />
              <span className="text-gray-600">Current Time</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Form Modal */}
      <Modal isOpen={showLessonModal} onClose={() => setShowLessonModal(false)}>
        <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-auto p-4 md:p-6">
          <div className="p-4 md:p-6 border-b border-gray-100">
            <div className="flex items-center gap-2">
              {isCreating ? (
                <>
                  <Plus className="w-5 h-5 md:w-6 md:h-6 text-emerald-600" />
                  <h3 className="text-lg md:text-xl font-semibold text-gray-800">
                    Create New Lesson
                  </h3>
                </>
              ) : (
                <>
                  <Edit2 className="w-5 h-5 md:w-6 md:h-6 text-emerald-600" />
                  <h3 className="text-lg md:text-xl font-semibold text-gray-800">
                    Edit Lesson
                  </h3>
                </>
              )}
            </div>
          </div>

          <div className="p-4 md:p-6 space-y-3 md:space-y-4">
            {formData.startTime &&
              formData.endTime &&
              formData.startTime >= formData.endTime && (
                <div className="text-xs text-red-600 bg-red-50 p-2 rounded-lg">
                  End time must be after start time
                </div>
              )}
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              <div>
                <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">
                  Day
                </label>
                <select
                  value={formData.dayOfWeek || ""}
                  onChange={(e) => {
                    const day = e.target.value;
                    const dayIndex = daysOfWeek.indexOf(day);
                    const date = formatDate(weekDates[dayIndex]);
                    setFormData({
                      ...formData,
                      dayOfWeek: day,
                      date,
                    });
                  }}
                  className="w-full px-2 py-1 md:px-3 md:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs md:text-sm"
                >
                  <option value="">Select Day</option>
                  {daysOfWeek.map((day) => (
                    <option key={day} value={day}>
                      {day}
                      {(day === "Saturday" || day === "Sunday") && " (Weekend)"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">
                  Type
                </label>
                <select
                  value={formData.lessonType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      lessonType: e.target.value as
                        | "Normal"
                        | "Special"
                        | "Activity",
                    })
                  }
                  className="w-full px-2 py-1 md:px-3 md:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs md:text-sm"
                >
                  <option value="Normal">Regular Class</option>
                  <option value="Special">Special Session</option>
                  <option value="Activity">Activity</option>
                </select>
              </div>
            </div>
            {formData.dayOfWeek && (
              <>
                <div>
                  <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">
                    Available Time Slots
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 mb-3">
                    {availableSlots.map((slot, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setFormData({
                            ...formData,
                            startTime: slot.start,
                            endTime: slot.end,
                          });
                        }}
                        className={`text-xs p-2 rounded-lg border ${
                          formData.startTime === slot.start &&
                          formData.endTime === slot.end
                            ? "bg-emerald-100 border-emerald-500 text-emerald-800"
                            : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                        }`}
                      >
                        {slot.start} - {slot.end}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 md:gap-4">
                  <div>
                    <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">
                      Start Time
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น 09:45"
                      value={formData.startTime || ""}
                      onChange={(e) => {
                        let startTime = e.target.value;
                        // Optional: ตัดช่องว่าง
                        startTime = startTime.trim();
                        setFormData({
                          ...formData,
                          startTime,
                          // รีเซ็ต endTime ถ้า startTime > endTime (เปรียบเทียบ string แบบง่าย)
                          endTime:
                            formData.endTime &&
                            compareTimeString(startTime, formData.endTime) > 0
                              ? ""
                              : formData.endTime,
                        });
                        setTimeConflictError(null);
                      }}
                      pattern="^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$" // optional: regex ตรวจ HH:mm
                      className="w-full px-2 py-1 md:px-3 md:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs md:text-sm"
                      inputMode="numeric"
                    />
                    {/* Optional: ขึ้น error ถ้ารูปแบบไม่ถูก */}
                    {formData.startTime &&
                      !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(
                        formData.startTime
                      ) && (
                        <p className="text-xs text-red-500 mt-1">
                          กรุณาใส่เวลาในรูปแบบ HH:mm เช่น 09:45
                        </p>
                      )}
                  </div>

                  <div>
                    <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">
                      End Time
                    </label>
                    <input
                      type="text"
                      placeholder="เช่น 11:30"
                      value={formData.endTime || ""}
                      onChange={(e) => {
                        let endTime = e.target.value;
                        endTime = endTime.trim();
                        setFormData({
                          ...formData,
                          endTime,
                          // ไม่บังคับ reset startTime แล้ว (ผู้ใช้ต้องเช็คเอง)
                        });
                        setTimeConflictError(null);
                      }}
                      disabled={!formData.startTime}
                      pattern="^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$"
                      className="w-full px-2 py-1 md:px-3 md:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs md:text-sm"
                      inputMode="numeric"
                    />
                    {formData.endTime &&
                      !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(
                        formData.endTime
                      ) && (
                        <p className="text-xs text-red-500 mt-1">
                          กรุณาใส่เวลาในรูปแบบ HH:mm เช่น 11:30
                        </p>
                      )}
                  </div>
                </div>

                {timeConflictError && (
                  <div className="text-xs text-red-600 bg-red-50 p-2 rounded-lg">
                    {timeConflictError}
                  </div>
                )}
              </>
            )}
            <div>
              <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">
                Subject
              </label>
              <select
                value={formData.subjectId || ""}
                onChange={(e) =>
                  setFormData({ ...formData, subjectId: e.target.value })
                }
                className="w-full px-2 py-1 md:px-3 md:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs md:text-sm"
              >
                <option value="">Select Subject</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                     {subject.subjectName} ({subject.subjectCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">
                Classroom
              </label>
              <select
                value={formData.classroomId || ""}
                onChange={(e) =>
                  setFormData({ ...formData, classroomId: e.target.value })
                }
                className="w-full px-2 py-1 md:px-3 md:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs md:text-sm"
              >
                <option value="">Select Classroom</option>
                {classrooms.map((classroom) => (
                  <option key={classroom.id} value={classroom.id}>
                    {classroom.classCode} - {classroom.classType}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs md:text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={formData.notes || ""}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                rows={2}
                className="w-full px-2 py-1 md:px-3 md:py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none text-xs md:text-sm"
                placeholder="Add notes..."
              />
            </div>
            <div className="flex items-center gap-2 p-2 md:p-3 bg-emerald-50 rounded-lg">
              <input
                type="checkbox"
                id="recurring"
                checked={formData.isRecurring}
                onChange={(e) =>
                  setFormData({ ...formData, isRecurring: e.target.checked })
                }
                className="w-3 h-3 md:w-4 md:h-4 text-emerald-600 rounded focus:ring-emerald-500"
              />
              <label
                htmlFor="recurring"
                className="text-xs md:text-sm text-gray-700 cursor-pointer"
              >
                Repeat weekly throughout the term
              </label>
            </div>
          </div>

          <div className="p-4 md:p-6 border-t border-gray-100 flex justify-between">
            {!isCreating && (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3 py-1 md:px-4 md:py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors duration-200 flex items-center gap-1 md:gap-2 text-xs md:text-sm"
              >
                <Trash2 className="w-3 h-3 md:w-4 md:h-4" />
                Delete Lesson
              </button>
            )}

            <div
              className={`flex gap-2 md:gap-3 ${isCreating ? "ml-auto" : ""}`}
            >
              <button
                onClick={() => {
                  setShowLessonModal(false);
                  setTimeConflictError(null);
                }}
                className="px-3 py-1 md:px-4 md:py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 text-xs md:text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-3 py-1 md:px-4 md:py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all duration-200 transform hover:scale-105 flex items-center gap-1 md:gap-2 text-xs md:text-sm"
              >
                <CheckCircle className="w-3 h-3 md:w-4 md:h-4" />
                Save
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Action Modal */}
      <Modal isOpen={showActionModal} onClose={() => setShowActionModal(false)}>
        <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-auto p-4 md:p-6">
          <div className="p-4 md:p-6 border-b border-gray-100">
            <div className="flex items-start justify-between">
              <div>
                {/* <h3 className="text-lg md:text-xl font-semibold text-gray-800 flex items-center gap-2">
                  {selectedLesson && (
                    <>
                      {getSubjectIcon(selectedLesson.subjectName)}{" "}
                      {selectedLesson.subjectName}
                    </>
                  )}
                </h3> */}
                {selectedLesson && (
                  <p className="text-xs md:text-sm text-gray-600 mt-1">
                    {selectedLesson.classroomName} • {selectedLesson.dayOfWeek}{" "}
                    {selectedLesson.startTime} - {selectedLesson.endTime}
                  </p>
                )}
              </div>
              <button
                onClick={() => setShowActionModal(false)}
                className="p-1 md:p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
              </button>
            </div>
          </div>

          <div className="p-4 md:p-6 space-y-2 md:space-y-3">
            <button className="w-full p-3 md:p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg md:rounded-xl hover:from-emerald-100 hover:to-teal-100 transition-all duration-300 flex items-center gap-2 md:gap-3 group">
              <ClipboardList className="w-4 h-4 md:w-5 md:h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <p className="font-medium text-gray-800 text-xs md:text-sm">
                  Attendance
                </p>
                <p className="text-xs text-gray-600">
                  Record student attendance
                </p>
              </div>
            </button>

            <button className="w-full p-3 md:p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg md:rounded-xl hover:from-blue-100 hover:to-indigo-100 transition-all duration-300 flex items-center gap-2 md:gap-3 group">
              <PenTool className="w-4 h-4 md:w-5 md:h-5 text-blue-600 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <p className="font-medium text-gray-800 text-xs md:text-sm">
                  Lesson Notes
                </p>
                <p className="text-xs text-gray-600">
                  Add topics covered and observations
                </p>
              </div>
            </button>

            <button className="w-full p-3 md:p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg md:rounded-xl hover:from-purple-100 hover:to-pink-100 transition-all duration-300 flex items-center gap-2 md:gap-3 group">
              <FileText className="w-4 h-4 md:w-5 md:h-5 text-purple-600 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <p className="font-medium text-gray-800 text-xs md:text-sm">
                  Assign Homework
                </p>
                <p className="text-xs text-gray-600">
                  Create and assign tasks to students
                </p>
              </div>
            </button>

            <button className="w-full p-3 md:p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg md:rounded-xl hover:from-amber-100 hover:to-orange-100 transition-all duration-300 flex items-center gap-2 md:gap-3 group">
              <BarChart3 className="w-4 h-4 md:w-5 md:h-5 text-amber-600 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <p className="font-medium text-gray-800 text-xs md:text-sm">
                  Record Grades
                </p>
                <p className="text-xs text-gray-600">
                  Manage scores and assessments
                </p>
              </div>
            </button>

            <button className="w-full p-3 md:p-4 bg-gradient-to-r from-red-50 to-rose-50 rounded-lg md:rounded-xl hover:from-red-100 hover:to-rose-100 transition-all duration-300 flex items-center gap-2 md:gap-3 group">
              <Flag className="w-4 h-4 md:w-5 md:h-5 text-red-600 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <p className="font-medium text-gray-800 text-xs md:text-sm">
                  Behavior Report
                </p>
                <p className="text-xs text-gray-600">
                  Record notable student behavior
                </p>
              </div>
            </button>

            <button className="w-full p-3 md:p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg md:rounded-xl hover:from-green-100 hover:to-emerald-100 transition-all duration-300 flex items-center gap-2 md:gap-3 group">
              <MessageSquare className="w-4 h-4 md:w-5 md:h-5 text-green-600 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <p className="font-medium text-gray-800 text-xs md:text-sm">
                  Communicate
                </p>
                <p className="text-xs text-gray-600">
                  Send messages to class students
                </p>
              </div>
            </button>

            <button className="w-full p-3 md:p-4 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg md:rounded-xl hover:from-indigo-100 hover:to-blue-100 transition-all duration-300 flex items-center gap-2 md:gap-3 group">
              <FolderOpen className="w-4 h-4 md:w-5 md:h-5 text-indigo-600 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <p className="font-medium text-gray-800 text-xs md:text-sm">
                  Lesson Materials
                </p>
                <p className="text-xs text-gray-600">
                  View and manage teaching resources
                </p>
              </div>
            </button>

            <button className="w-full p-3 md:p-4 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg md:rounded-xl hover:from-teal-100 hover:to-cyan-100 transition-all duration-300 flex items-center gap-2 md:gap-3 group">
              <Bell className="w-4 h-4 md:w-5 md:h-5 text-teal-600 group-hover:scale-110 transition-transform" />
              <div className="text-left">
                <p className="font-medium text-gray-800 text-xs md:text-sm">
                  Set Notification
                </p>
                <p className="text-xs text-gray-600">
                  Get reminders before this lesson
                </p>
              </div>
            </button>
          </div>

          <div className="p-4 md:p-6 border-t border-gray-100">
            <button
              onClick={() => {
                setShowActionModal(false);
                handleLessonClick(selectedLesson!);
              }}
              className="w-full px-3 py-1 md:px-4 md:py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center gap-1 md:gap-2 text-xs md:text-sm"
            >
              <Edit2 className="w-3 h-3 md:w-4 md:h-4" />
              Edit Lesson Details
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
      >
        <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-auto p-4 md:p-6">
          <div className="p-4 md:p-6 text-center">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4">
              <AlertCircle className="w-6 h-6 md:w-8 md:h-8 text-red-600" />
            </div>
            <h3 className="text-md md:text-lg font-semibold text-gray-800 mb-2">
              Confirm Delete Lesson?
            </h3>
            <p className="text-xs md:text-sm text-gray-600 mb-4 md:mb-6">
              Are you sure you want to delete this lesson? This action cannot be
              undone.
            </p>
            <div className="flex gap-2 md:gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-3 py-1 md:px-4 md:py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 text-xs md:text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-3 py-1 md:px-4 md:py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 text-xs md:text-sm"
              >
                Delete Lesson
              </button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Settings Modal */}
      <Modal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      >
        <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-auto p-4 md:p-6">
          <div className="p-4 md:p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-lg md:text-xl font-semibold text-gray-800 flex items-center gap-2">
                <Settings className="w-5 h-5 md:w-6 md:h-6 text-emerald-600" />
                Schedule Settings
              </h3>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="p-1 md:p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
              </button>
            </div>
          </div>

          <div className="p-4 md:p-6 space-y-4 md:space-y-6 max-h-[60vh] overflow-y-auto">
            <div>
              <h4 className="font-medium text-gray-800 mb-2 md:mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 md:w-5 md:h-5 text-emerald-600" />
                Visible Days
              </h4>
              <div className="space-y-1 md:space-y-2">
                {daysOfWeek.map((day) => (
                  <label
                    key={day}
                    className="flex items-center gap-2 p-1 md:p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={visibleDays.includes(day)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setVisibleDays(
                            [...visibleDays, day].sort(
                              (a, b) =>
                                daysOfWeek.indexOf(a) - daysOfWeek.indexOf(b)
                            )
                          );
                        } else {
                          setVisibleDays(visibleDays.filter((d) => d !== day));
                        }
                      }}
                      className="w-3 h-3 md:w-4 md:h-4 text-emerald-600 rounded focus:ring-emerald-500"
                    />
                    <span className="flex items-center gap-1 md:gap-2 text-xs md:text-sm">
                      {dayIcons[day as keyof typeof dayIcons]}
                      {day}
                    </span>
                    {day === "Saturday" || day === "Sunday" ? (
                      <span className="text-xs text-amber-600 bg-amber-100 px-1 py-0.5 md:px-2 md:py-1 rounded-full">
                        Weekend
                      </span>
                    ) : null}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-800 mb-2 md:mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 md:w-5 md:h-5 text-emerald-600" />
                Visible Time Slots
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-1 md:gap-2">
                {timeSlots.map((slot) => (
                  <label
                    key={slot}
                    className="flex items-center gap-1 md:gap-2 p-1 md:p-2 hover:bg-gray-50 rounded-lg cursor-pointer text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={visibleTimeSlots.includes(slot)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setVisibleTimeSlots(
                            [...visibleTimeSlots, slot].sort()
                          );
                        } else {
                          setVisibleTimeSlots(
                            visibleTimeSlots.filter((s) => s !== slot)
                          );
                        }
                      }}
                      className="w-3 h-3 md:w-4 md:h-4 text-emerald-600 rounded focus:ring-emerald-500"
                    />
                    <span>{slot}</span>
                    {parseInt(slot.split(":")[0]) >= 18 ? (
                      <span className="text-xs text-purple-600 bg-purple-100 px-1 py-0.5 md:px-2 md:py-1 rounded-full">
                        Evening
                      </span>
                    ) : null}
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-emerald-50 p-2 md:p-4 rounded-lg">
              <p className="text-xs md:text-sm text-emerald-800">
                <strong>Tip:</strong> Customize your schedule to show only the
                days and times you teach. Perfect for teachers with weekend
                classes or evening sessions!
              </p>
            </div>
          </div>

          <div className="p-4 md:p-6 border-t border-gray-100 flex justify-between">
            <button
              onClick={() => {
                setVisibleDays([
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                ]);
                setVisibleTimeSlots([
                  "08:00",
                  "09:00",
                  "10:00",
                  "11:00",
                  "12:00",
                  "13:00",
                  "14:00",
                  "15:00",
                ]);
              }}
              className="px-3 py-1 md:px-4 md:py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200 text-xs md:text-sm"
            >
              Reset to Default
            </button>
            <button
              onClick={() => setShowSettingsModal(false)}
              className="px-3 py-1 md:px-4 md:py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all duration-200 transform hover:scale-105 flex items-center gap-1 md:gap-2 text-xs md:text-sm"
            >
              <Check className="w-3 h-3 md:w-4 md:h-4" />
              Apply Settings
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
